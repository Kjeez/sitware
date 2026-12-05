import { listCategories } from "@lib/data/categories"
import { listAllProducts } from "@lib/sitline-catalogue"
import { whatsappLink } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SitlineProductCard from "@modules/sitline/product-card"

/** Fields the product page needs (full gallery and metadata). */
export const PRODUCT_FIELDS = "*categories,*images,+metadata,+tags"

export const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest first" },
  { key: "az", label: "Name A–Z" },
] as const

export type SortKey = (typeof SORTS)[number]["key"]

const isSort = (value?: string): value is SortKey => SORTS.some((s) => s.key === value)

/** The SITLINE shop: search, category filter, sort, product grid and a bulk-order strip. */
export default async function SitlineShop({
  countryCode,
  categoryHandle,
  query,
  sort: sortParam,
}: {
  countryCode: string
  categoryHandle?: string
  query?: string
  sort?: string
}) {
  const categories = (await listCategories().catch(() => [])).filter((c) => !c.parent_category_id)
  const active = categories.find((c) => c.handle === categoryHandle)
  const sort: SortKey = isSort(sortParam) ? sortParam : "featured"
  const q = query?.trim().slice(0, 80) ?? ""

  const all = await listAllProducts(countryCode, { categoryId: active?.id })

  const needle = q.toLowerCase()
  const matches = needle
    ? all.filter((p) =>
        [p.title, p.subtitle, p.categories?.map((c) => c.name).join(" ")]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle)
      )
    : all

  const time = (p: { created_at?: string | Date | null }) => (p.created_at ? new Date(p.created_at).getTime() : 0)
  const products = [...matches].sort((a, b) => {
    if (sort === "az") return (a.title ?? "").localeCompare(b.title ?? "")
    if (sort === "newest") return time(b) - time(a)
    return time(a) - time(b)
  })

  const filtered = Boolean(q || active)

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

        <form className="sl-search" role="search" method="get" action={`/${countryCode}/store`}>
          {active ? <input type="hidden" name="category" value={active.handle} /> : null}
          <label className="sl-search-box">
            <span className="sl-sr">Search products</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input type="search" name="q" defaultValue={q} placeholder="Search chandeliers, chairs, mirrors…" maxLength={80} />
          </label>
          <label className="sl-sort">
            <span className="sl-sr">Sort by</span>
            <select name="sort" defaultValue={sort} aria-label="Sort by">
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="sb-btn sb-btn-orange">
            Search
          </button>
        </form>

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
        <p className="sl-count" aria-live="polite">
          Showing <strong>{products.length}</strong> {products.length === 1 ? "product" : "products"}
          {q ? (
            <>
              {" "}
              for “<strong>{q}</strong>”
            </>
          ) : null}
          {filtered ? (
            <>
              {" · "}
              <LocalizedClientLink href="/store" className="sl-clear">
                Clear filters
              </LocalizedClientLink>
            </>
          ) : null}
        </p>
        {products.length ? (
          <div className="sl-grid">
            {products.map((p) => (
              <SitlineProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="sl-empty">
            <h2>{filtered ? "Nothing matches that." : "New pieces are being added."}</h2>
            <p>
              {filtered
                ? "Try a different word or category, or tell us what you need and we'll send photos and prices on WhatsApp."
                : "Tell us what you need and we'll send photos and prices on WhatsApp."}
            </p>
            <a
              className="sb-btn sb-btn-orange"
              href={whatsappLink(
                q ? `Hi SITLINE, I'm looking for ${q}. Can you share options?` : "Hi SITLINE, I'm looking for furniture. Can you share your catalogue?"
              )}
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
