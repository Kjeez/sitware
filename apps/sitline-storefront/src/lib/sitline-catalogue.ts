import { HttpTypes } from "@medusajs/types"

import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { USE_MEDUSA } from "@lib/catalogue-source"
import catalogue from "../../public/catalogue/catalog.json"

// Default source: public/catalogue (catalog.json plus WebP photos), so the site needs no backend and
// can be hosted on Vercel alone. CATALOGUE_SOURCE=medusa reads the same products from Medusa instead
// (the shop then also needs NEXT_PUBLIC_MEDUSA_* set). See lib/catalogue-source.ts.

/** Fields for product tiles: the thumbnail is enough, so the lists stay light. */
export const LIST_FIELDS = "*categories,+thumbnail,+created_at"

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

/**
 * One entry of public/catalogue/catalog.json. Only handle, title, category and images are required.
 * The rest is optional and shown on the product page when present: add it to the JSON once the
 * real details are confirmed (nothing is invented; missing details show "[to confirm]").
 */
type CatalogueEntry = {
  handle: string
  title: string
  category: string
  images: string[]
  subtitle?: string
  description?: string
  dimensions?: string
  finish?: string
  material?: string
  customisation?: string
  features?: string[]
}

const photoUrl = (path: string) => `/catalogue/${path}`

const staticCategories = (): HttpTypes.StoreProductCategory[] =>
  (catalogue.categories as string[]).map((handle, index) => ({
    id: handle,
    handle,
    name: CATEGORY_NAMES[handle] ?? handle,
    description: "",
    parent_category_id: null,
    rank: index,
  })) as unknown as HttpTypes.StoreProductCategory[]

const staticProducts = (): HttpTypes.StoreProduct[] => {
  const categories = staticCategories()
  return (catalogue.products as CatalogueEntry[]).map((entry, index) => {
    const category = categories.find((c) => c.handle === entry.category)
    const images = entry.images.map((path, i) => ({ id: `${entry.handle}-${i}`, url: photoUrl(path), rank: i }))
    const { dimensions, finish, material, customisation, features } = entry
    return {
      id: entry.handle,
      handle: entry.handle,
      title: entry.title,
      subtitle: entry.subtitle ?? null,
      description: entry.description ?? null,
      thumbnail: images[0]?.url ?? null,
      images,
      categories: category ? [category] : [],
      // File order is the import order, so "Featured" and "Newest" keep their meaning.
      created_at: new Date(Date.UTC(2026, 0, 1) + index * 60_000).toISOString(),
      metadata: { dimensions, finish, material, customisation, features },
    }
  }) as unknown as HttpTypes.StoreProduct[]
}

/** Top-level categories for the shop pills and the home page. */
export async function listShopCategories(): Promise<HttpTypes.StoreProductCategory[]> {
  if (!USE_MEDUSA) return staticCategories()
  return (await listCategories()).filter((c) => !c.parent_category_id)
}

/**
 * Every product for a country. The store API returns at most 100 per request, so the Medusa path
 * pages until the whole catalogue is in (capped at 1,000 products).
 */
export async function listAllProducts(
  countryCode: string,
  options: { categoryId?: string; fields?: string } = {}
): Promise<HttpTypes.StoreProduct[]> {
  if (!USE_MEDUSA) {
    return staticProducts().filter((p) => !options.categoryId || p.categories?.[0]?.id === options.categoryId)
  }
  const products: HttpTypes.StoreProduct[] = []
  for (let page = 1, more = true; more && page <= 10; page++) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode,
      queryParams: {
        limit: 100,
        fields: options.fields ?? LIST_FIELDS,
        ...(options.categoryId ? { category_id: [options.categoryId] } : {}),
      },
    })
    products.push(...response.products)
    more = nextPage !== null
  }
  return products
}

/** One product by handle, or undefined. Full gallery and metadata (for the product page). */
export async function getProductByHandle(
  countryCode: string,
  handle: string,
  fields: string
): Promise<HttpTypes.StoreProduct | undefined> {
  if (!USE_MEDUSA) return staticProducts().find((p) => p.handle === handle)
  return listProducts({ countryCode, queryParams: { handle, fields } }).then(({ response }) => response.products[0])
}

/** Up to `count` other products from the same category. */
export async function listRelatedProducts(
  countryCode: string,
  product: HttpTypes.StoreProduct,
  fields: string,
  count = 3
): Promise<HttpTypes.StoreProduct[]> {
  const categoryId = product.categories?.[0]?.id
  if (!USE_MEDUSA) {
    return staticProducts()
      .filter((p) => p.id !== product.id && (!categoryId || p.categories?.[0]?.id === categoryId))
      .slice(0, count)
  }
  return listProducts({
    countryCode,
    queryParams: { limit: count + 1, fields, ...(categoryId ? { category_id: [categoryId] } : {}) },
  })
    .then(({ response }) => response.products.filter((p) => p.id !== product.id).slice(0, count))
    .catch(() => [])
}
