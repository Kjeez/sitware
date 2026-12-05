/* eslint-disable @next/next/no-img-element -- showroom photography with fixed art direction */
import { Metadata } from "next"

import { listCategories } from "@lib/data/categories"
import { listAllProducts } from "@lib/sitline-catalogue"
import { SITE_URL } from "@lib/site"
import { SITLINE, whatsappLink } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SitlineProductCard from "@modules/sitline/product-card"
import JsonLd from "@modules/sitware/json-ld"

export const metadata: Metadata = {
  title: "SITLINE | Furniture, Seating, Lighting & Decor in Rohtak",
  description:
    "SITLINE, Rohtak: office furniture, café and salon seating, sofas, chandeliers, lighting and decor. Manufacturer, wholesale and retail with pan-India shipping.",
}

const TICKER = ["Office Chairs", "Executive Tables", "Sofas", "Café Furniture", "Salon Chairs", "Chandeliers", "Wall Lights", "Mirrors", "Decor", "Artificial Plants"]

const SPACES = [
  { key: "offices", category: "office-chairs", title: "Offices", text: "Executive desks, office chairs, storage", img: "/images/sitline/offices.webp", alt: "Executive office cabin" },
  { key: "cafes", category: "cafe-lounge-seating", title: "Cafés", text: "Café tables, chairs, lounge seating", img: "/images/sitline/cafes.webp", alt: "Café table and chairs" },
  { key: "salons", category: "salon-furniture", title: "Salons", text: "Salon chairs in any fabric and colour", img: "/images/sitline/salons.webp", alt: "Salon chairs in the showroom" },
  { key: "homes", category: "decor-sculptures", title: "Homes", text: "Sofas, centre tables, mirrors, decor", img: "/images/sitline/homes.webp", alt: "Sofas and centre tables" },
]

const CATEGORIES = ["Office Chairs", "Executive Tables", "Sofas", "Centre Tables", "Café Furniture", "Salon Chairs", "Bar Stools", "Storage & Wardrobes", "Wall Lights", "Mirrors", "Artificial Plants"]

const REASONS = [
  { title: "Importer & manufacturer", text: "No middleman between you and the product." },
  { title: "Wholesale & retail", text: "One chair or a complete office, café or salon." },
  { title: "Made your way", text: "Custom sizes, fabrics and finishes." },
  { title: "Pan-India shipping", text: "Delivered from our Rohtak showroom to your city." },
]

function Arrow({ big = false }: { big?: boolean }) {
  return (
    <span className={big ? "sb-arrow sb-arrow-big" : "sb-arrow"} aria-hidden="true">
      →
    </span>
  )
}

/** One product per category first, so the featured row shows the range rather than one aisle. */
function pickFeatured<T extends { categories?: { id: string }[] | null }>(products: T[], count: number): T[] {
  const byCategory = new Map<string, T[]>()
  for (const product of products) {
    const key = product.categories?.[0]?.id ?? "none"
    byCategory.set(key, [...(byCategory.get(key) ?? []), product])
  }
  const picked: T[] = []
  for (let round = 0; picked.length < count; round++) {
    const before = picked.length
    for (const list of Array.from(byCategory.values())) {
      if (list[round] && picked.length < count) picked.push(list[round])
    }
    if (picked.length === before) break
  }
  return picked
}

export default async function Home(props: { params: Promise<{ countryCode: string }> }) {
  const { countryCode } = await props.params
  const [categories, products] = await Promise.all([
    listCategories().then((list) => list.filter((c) => !c.parent_category_id)).catch(() => []),
    listAllProducts(countryCode).catch(() => []),
  ])
  const featured = pickFeatured(
    products.filter((p) => p.thumbnail),
    8
  )
  const categoryHref = (handle: string) =>
    categories.some((c) => c.handle === handle) ? `/store?category=${handle}` : "/store"

  return (
    <div className="sb-home">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FurnitureStore",
          name: SITLINE.name,
          url: SITE_URL,
          slogan: SITLINE.tagline,
          telephone: SITLINE.phoneDisplay,
          address: {
            "@type": "PostalAddress",
            streetAddress: "400 m from Radha Soami Satsang Marg, towards Jind Chowk, near Beri Wala Bagh",
            addressLocality: "Rohtak",
            addressRegion: "Haryana",
            postalCode: "124001",
            addressCountry: "IN",
          },
        }}
      />

      {/* HERO */}
      <section className="sb-hero" aria-labelledby="hero-title">
        <img className="sb-cover" src="/images/sitline/hero.webp" alt="Inside the SITLINE showroom in Rohtak: chandeliers, sofas and centre tables" fetchPriority="high" />
        <div className="sb-hero-shade" aria-hidden="true" />
        <div className="sb-hero-inner">
          <span className="sb-badge">
            <i aria-hidden="true" /> Now open in Rohtak
          </span>
          <h1 id="hero-title" className="sb-display">
            Furniture.
            <br />
            Seating.
            <br />
            <em>Interiors.</em>
          </h1>
          <div className="sb-hero-foot">
            <p>Office furniture, café and salon seating, sofas, chandeliers and decor — under one roof, straight from the manufacturer.</p>
            <div className="sb-actions">
              <LocalizedClientLink href="/store" className="sb-btn sb-btn-orange">
                Shop now →
              </LocalizedClientLink>
              <a href={whatsappLink("Hi SITLINE, I'd like to know more about your products.")} className="sb-btn sb-btn-outline" target="_blank" rel="noopener noreferrer">
                WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="sb-ticker" aria-label="What we sell">
        <div className="sb-ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy} aria-hidden={copy === 1 || undefined}>
              {TICKER.map((item) => (
                <span key={item}>
                  {item} <b>✦</b>{" "}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* SHOP BY SPACE */}
      <section id="spaces" className="sb-section" aria-labelledby="spaces-title">
        <div className="sb-head">
          <div>
            <span className="sb-kicker">Shop by space</span>
            <h2 id="spaces-title" className="sb-h2">
              Built for
              <br />
              every space.
            </h2>
          </div>
          <p>From a single chair to a complete fit-out — pick your space and we&apos;ll bring the rest.</p>
        </div>
        <div className="sb-spaces">
          {SPACES.map((space, i) => (
            <LocalizedClientLink href={categoryHref(space.category)} className="sb-card sb-space" key={space.key} data-reveal="" data-delay={i * 80}>
              <img src={space.img} alt={space.alt} loading="lazy" />
              <div className="sb-card-copy">
                <span className="sb-num">0{i + 1}</span>
                <h3>{space.title}</h3>
                <p>{space.text}</p>
              </div>
            </LocalizedClientLink>
          ))}
        </div>
      </section>

      {/* FEATURED PIECES */}
      {featured.length ? (
        <section id="featured" className="sb-section" aria-labelledby="featured-title">
          <div className="sb-head">
            <div>
              <span className="sb-kicker">From the showroom</span>
              <h2 id="featured-title" className="sb-h2">
                Fresh
                <br />
                picks.
              </h2>
            </div>
            <LocalizedClientLink href="/store" className="sb-view-all">
              View all {products.length} products →
            </LocalizedClientLink>
          </div>
          <div className="sl-grid">
            {featured.map((product) => (
              <SitlineProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {/* LIGHTING */}
      <section id="lighting" className="sb-lighting" aria-labelledby="lighting-title">
        <img className="sb-cover" src="/images/sitline/chandelier-band.webp" alt="Chandeliers lit up in the SITLINE showroom" loading="lazy" />
        <div className="sb-lighting-shade" aria-hidden="true" />
        <div className="sb-lighting-inner">
          <span className="sb-kicker">Chandeliers &amp; lighting</span>
          <h2 id="lighting-title" className="sb-display sb-display-md">
            Light that
            <br />
            <em>turns heads.</em>
          </h2>
          <p>Crystal, glass-leaf, globe and LED ring chandeliers, pendants, wall lights and table-top lights — handpicked designs for homes, cafés and offices.</p>
          <a href={whatsappLink("Hi SITLINE, please share chandelier designs and prices.")} className="sb-btn sb-btn-orange" target="_blank" rel="noopener noreferrer">
            Get designs &amp; prices on WhatsApp
          </a>
        </div>
      </section>

      {/* WHAT WE SELL */}
      <section id="shop" className="sb-section" aria-labelledby="shop-title">
        <span className="sb-kicker">Shop by category</span>
        <h2 id="shop-title" className="sb-h2 sb-mb">
          What we sell.
        </h2>
        <div className="sb-bento">
          <LocalizedClientLink href={categoryHref("office-chairs")} className="sb-card sb-tile sb-tile-tall">
            <img src="/images/sitline/chairs.webp" alt="Office and executive chairs" loading="lazy" />
            <div className="sb-tile-copy">
              <h3>Seating</h3>
              <Arrow big />
            </div>
          </LocalizedClientLink>
          <LocalizedClientLink href={categoryHref("chandeliers-pendant-lights")} className="sb-card sb-tile">
            <img src="/images/sitline/lighting.webp" alt="Chandeliers and pendant lights" loading="lazy" />
            <div className="sb-tile-copy">
              <h3>Lighting</h3>
              <Arrow />
            </div>
          </LocalizedClientLink>
          <LocalizedClientLink href={categoryHref("decor-sculptures")} className="sb-card sb-tile">
            <img src="/images/sitline/decor.webp" alt="Mirrors, wall art and decor" loading="lazy" />
            <div className="sb-tile-copy">
              <h3>Decor</h3>
              <Arrow />
            </div>
          </LocalizedClientLink>
          <div className="sb-chip-panel">
            <p className="sb-chip-title">
              Everything in the showroom,
              <br />
              one tap away.
            </p>
            <div className="sb-chips">
              {categories.length
                ? categories.map((category) => (
                    <LocalizedClientLink href={`/store?category=${category.handle}`} className="sb-chip" key={category.id}>
                      {category.name}
                    </LocalizedClientLink>
                  ))
                : CATEGORIES.map((category) => (
                    <LocalizedClientLink href="/store" className="sb-chip" key={category}>
                      {category}
                    </LocalizedClientLink>
                  ))}
            </div>
            <LocalizedClientLink href="/store" className="sb-view-all">
              View all products →
            </LocalizedClientLink>
          </div>
        </div>
      </section>

      {/* WHY SITLINE */}
      <section className="sb-why" aria-labelledby="why-title">
        <h2 id="why-title" className="sb-h2">
          Straight from
          <br />
          the manufacturer.
        </h2>
        <div className="sb-reasons">
          {REASONS.map((reason, i) => (
            <div className="sb-reason" key={reason.title} data-reveal="" data-delay={i * 80}>
              <span>0{i + 1}</span>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BULK */}
      <section id="bulk" className="sb-section sb-bulk" aria-labelledby="bulk-title">
        <span className="sb-kicker">Bulk &amp; project orders</span>
        <h2 id="bulk-title" className="sb-display sb-display-md">
          Setting up an office, café or salon?
        </h2>
        <p>Send us your requirement — we&apos;ll share designs, bulk pricing and delivery timelines.</p>
        <div className="sb-actions sb-actions-center">
          <a href={whatsappLink("Hi SITLINE, I need a bulk quote for my office/café/salon.")} className="sb-btn sb-btn-orange" target="_blank" rel="noopener noreferrer">
            Get a bulk quote
          </a>
          <a href={SITLINE.phoneHref} className="sb-btn sb-btn-outline">
            Call {SITLINE.phoneDisplay}
          </a>
        </div>
      </section>

      {/* VISIT */}
      <section id="visit" className="sb-visit" aria-labelledby="visit-title">
        <img src="/images/sitline/visit.webp" alt="The SITLINE showroom floor" loading="lazy" />
        <div className="sb-visit-copy">
          <span className="sb-kicker">Visit the showroom</span>
          <h2 id="visit-title" className="sb-h2">
            Come see it
            <br />
            in person.
          </h2>
          <address>
            {SITLINE.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <a href={SITLINE.phoneHref} className="sb-visit-phone">
            {SITLINE.phoneDisplay}
          </a>
          <div className="sb-actions">
            <a href={SITLINE.mapsUrl} className="sb-btn sb-btn-orange" target="_blank" rel="noopener noreferrer">
              Get directions →
            </a>
            <a href={SITLINE.instagramUrl} className="sb-btn sb-btn-outline" target="_blank" rel="noopener noreferrer">
              @sitline.in
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
