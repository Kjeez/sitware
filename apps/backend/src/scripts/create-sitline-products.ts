import { readFile } from "node:fs/promises"
import path from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import { createProductCategoriesWorkflow, createProductsWorkflow } from "@medusajs/medusa/core-flows"

const CHANNEL_NAME = "SITLINE"
// The catalogue lives with the storefront (apps/sitline-storefront/public/catalogue). The Docker image
// copies it to /app/data/sitline-products and sets SITLINE_DATA_DIR.
const DATA_DIR = path.resolve(process.cwd(), process.env.SITLINE_DATA_DIR ?? "../sitline-storefront/public/catalogue")

const CATEGORY_NAMES: Record<string, string> = {
  "chandeliers-pendant-lights": "Chandeliers & Pendant Lights",
  "wall-lights": "Wall Lights",
  "wall-clocks-mirrors": "Wall Clocks & Mirrors",
  "salon-furniture": "Salon Furniture",
  "office-chairs": "Office Chairs",
  "cafe-lounge-seating": "Café & Lounge Seating",
  "executive-tables-storage": "Tables & Storage",
  "home-temples": "Home Temples",
  "decor-sculptures": "Decor & Sculptures",
  fountains: "Fountains",
  "artificial-plants-planters": "Plants & Planters",
}

type CatalogProduct = { handle: string; title: string; category: string; images: string[] }

/**
 * Creates the SITLINE catalogue from the storefront's public/catalogue/catalog.json (titles, categories and
 * compressed WebP photos). Products have NO prices or stock: every item is "Price on
 * request" on the storefront. Photos are uploaded through Medusa's file module, so they land in
 * S3 when configured and in local static storage otherwise. Safe to re-run: existing handles and
 * categories are skipped.
 *
 *   pnpm --filter @sitware/backend exec medusa exec ./src/scripts/create-sitline-products.ts
 */
export default async function createSitlineProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fileService = container.resolve(Modules.FILE)

  const { data: channels } = await query.graph({
    entity: "sales_channel",
    fields: ["id"],
    filters: { name: CHANNEL_NAME },
  })
  const channelId = channels[0]?.id
  if (!channelId) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "SITLINE sales channel not found. Run configure-sitline-storefront.ts first."
    )
  }
  const { data: profiles } = await query.graph({ entity: "shipping_profile", fields: ["id", "type"] })
  const shippingProfileId = (profiles.find((profile) => profile.type === "default") ?? profiles[0])?.id
  if (!shippingProfileId) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No shipping profile found. Run setup-checkout first.")
  }

  const catalog = JSON.parse(await readFile(path.join(DATA_DIR, "catalog.json"), "utf8")) as {
    products: CatalogProduct[]
  }

  // Categories
  const { data: existingCategories } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle"],
  })
  const categoryIds = new Map(existingCategories.map((category) => [category.handle, category.id]))
  const missingCategories = Object.entries(CATEGORY_NAMES).filter(([handle]) => !categoryIds.has(handle))
  if (missingCategories.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCategories.map(([handle, name]) => ({ handle, name, is_active: true })),
      },
    })
    result.forEach((category) => categoryIds.set(category.handle, category.id))
    logger.info(`Created ${result.length} categories.`)
  }

  // Products
  const { data: existingProducts } = await query.graph({ entity: "product", fields: ["handle"] })
  const existingHandles = new Set(existingProducts.map((product) => product.handle))

  let created = 0
  for (const product of catalog.products) {
    if (existingHandles.has(product.handle)) {
      continue
    }
    const categoryId = categoryIds.get(product.category)
    if (!categoryId) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `Unknown category "${product.category}"`)
    }

    const urls: string[] = []
    for (const image of product.images) {
      const content = await readFile(path.join(DATA_DIR, image))
      const [file] = await fileService.createFiles([
        {
          filename: `sitline/${image.replace("/", "-")}`,
          mimeType: "image/webp",
          content: content.toString("base64"),
          access: "public",
        },
      ])
      urls.push(file.url)
    }

    await createProductsWorkflow(container).run({
      input: {
        products: [
          {
            title: product.title,
            handle: product.handle,
            status: "published",
            shipping_profile_id: shippingProfileId,
            category_ids: [categoryId],
            sales_channels: [{ id: channelId }],
            thumbnail: urls[0],
            images: urls.map((url) => ({ url })),
            // Medusa needs one option and variant. It carries no price or stock: the storefront
            // shows "Price on request" and sells through WhatsApp.
            options: [{ title: "Type", values: ["Standard"] }],
            variants: [
              {
                title: "Standard",
                options: { Type: "Standard" },
                manage_inventory: false,
                allow_backorder: false,
                prices: [],
              },
            ],
          },
        ],
      },
    })
    created++
    logger.info(`Created "${product.title}" with ${urls.length} photo(s).`)
  }

  logger.info(`Done: ${created} product(s) created, ${catalog.products.length - created} already existed.`)
}
