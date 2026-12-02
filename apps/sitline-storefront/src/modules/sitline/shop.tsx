import { HttpTypes } from "@medusajs/types"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { whatsappLink } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SitlineProductCard from "@modules/sitline/product-card"

export const PRODUCT_FIELDS = "*categories,*images,+metadata,+tags"

/** The SITLINE shop: category filter, product grid and a bulk-order strip. */
export default async function SitlineShop({
  countryCode,
  categoryHandle,
}: {
  countryCode: string
  categoryHandle?: string
}) {
  const categories = (await listCategories().catch(() => [])).filter((c) => !c.parent_category_id)
  const active = categories.find((c) => c.handle === categoryHandle)

  // The store API returns at most 100 products per request, so page until the whole catalogue is in.
  const products: HttpTypes.StoreProduct[] = []
  for (let page = 1, more = true; more && page <= 10; page++) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode,
      queryParams: {
        limit: 100,
        fields: PRODUCT_FIELDS,
        ...(active ? { category_id: [active.id] } : {}),
      },
    })
    products.push(...response.products)
    more = nextPage !== null
  }

  return (
    <div className="sl-page">
      <section className="sl-page-head">
        <p className="sl-crumbs">
          <LocalizedClientLink href="/">Home</LocalizedClientLink> / <span>Shop</span>
        </p>
        <div className="sl-page-title-row">
          <h1 className="sl-h1">
            Shop the
            <br />
            <em>showroom.</em>
          </h1>
          <p className="sl-lede">
            Furniture, seating, lighting and decor — straight from the manufacturer. Prices on request; bulk rates for
            offices, cafés and salons.
          </p>
        </div>
        <div className="sl-pills" role="group" aria-label="Filter by category">
          <LocalizedClientLink href="/store" className="sl-pill" data-active={!active}>
            All
          </LocalizedClientLink>
          {categories.map((c) => (
            <LocalizedClientLink
              key={c.id}
              href={`/store?category=${c.handle}`}
              className="sl-pill"
              data-active={active?.id === c.id}
            >
              {c.name}
            </LocalizedClientLink>
          ))}
        </div>
      </section>

      <section className="sl-shop-body">
        <p className="sl-count">
          Showing <strong>{products.length}</strong> {products.length === 1 ? "product" : "products"}
        </p>
        {products.length ? (
          <div className="sl-grid">
            {products.map((p) => (
              <SitlineProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="sl-empty">
            <h2>New pieces are being added.</h2>
            <p>Tell us what you need and we&apos;ll send photos and prices on WhatsApp.</p>
            <a
              className="sb-btn sb-btn-orange"
              href={whatsappLink("Hi SITLINE, I'm looking for furniture. Can you share your catalogue?")}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask on WhatsApp
            </a>
          </div>
        )}
      </section>

      <section className="sl-strip">
        <div>
          <h2>
            Can&apos;t find it?
          </h2>
          <p>Send us a photo — we&apos;ll make it in your size and finish. Offices, cafés and salons get bulk pricing.</p>
        </div>
        <a
          className="sb-btn sb-btn-dark"
          href={whatsappLink("Hi SITLINE, I have a photo of what I need. Can you make it?")}
          target="_blank"
          rel="noopener noreferrer"
        >
          Send on WhatsApp →
        </a>
      </section>
    </div>
  )
}
