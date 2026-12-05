"use client"

/* eslint-disable @next/next/no-img-element -- product photos come from the Medusa file store */
import { SITLINE, whatsappLink } from "@lib/sitline"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useCallback, useEffect, useState } from "react"

const TABS = [
  { key: "desc", label: "Description" },
  { key: "size", label: "Size & finish" },
  { key: "ship", label: "Delivery" },
] as const

type Meta = Record<string, unknown> | null | undefined

function text(meta: Meta, key: string): string | null {
  const v = meta?.[key]
  return typeof v === "string" && v.trim() ? v.trim() : null
}

/** Highlights come from product metadata `features` (one per line); nothing is invented. */
function features(meta: Meta): string[] {
  const v = meta?.features
  if (Array.isArray(v)) return v.map(String).filter(Boolean)
  if (typeof v === "string") return v.split("\n").map((s) => s.trim()).filter(Boolean)
  return []
}

export default function SitlineProductDetail({
  product,
  related,
  productUrl,
}: {
  product: HttpTypes.StoreProduct
  related: HttpTypes.StoreProduct[]
  /** Public link to this page, sent along in the WhatsApp message so the team sees which piece it is. */
  productUrl: string
}) {
  const images = (product.images?.map((i) => i.url).filter(Boolean) as string[]) ?? []
  if (!images.length && product.thumbnail) images.push(product.thumbnail)
  const [img, setImg] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("desc")
  const meta = product.metadata as Meta
  const category = product.categories?.[0]
  const list = features(meta)
  const title = product.title ?? "this product"

  const message = [
    `Hi SITLINE, I'd like the price for ${title}${qty > 1 ? ` (quantity ${qty})` : ""}.`,
    category ? `Category: ${category.name}` : null,
    `Link: ${productUrl}`,
  ]
    .filter(Boolean)
    .join("\n")

  const step = useCallback((dir: number) => setImg((i) => (i + dir + images.length) % images.length), [images.length])
  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false)
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    document.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [zoom, step])
  const confirm = (v: string | null) => v ?? "[to confirm]"

  return (
    <div className="sl-page">
      <p className="sl-crumbs sl-crumbs-pad">
        <LocalizedClientLink href="/">Home</LocalizedClientLink> /{" "}
        <LocalizedClientLink href="/store">Shop</LocalizedClientLink>
        {category ? (
          <>
            {" "}
            / <LocalizedClientLink href={`/store?category=${category.handle}`}>{category.name}</LocalizedClientLink>
          </>
        ) : null}{" "}
        / <span>{title}</span>
      </p>

      <section className="sl-pd">
        <div className="sl-pd-gallery">
          <button
            type="button"
            className="sl-pd-main"
            aria-label="Zoom photo"
            disabled={!images[img]}
            onClick={() => setZoom(true)}
          >
            {images[img] ? <img src={images[img]} alt={`${title} — view ${img + 1}`} /> : null}
            {images[img] ? <span className="sl-pd-zoom">Tap to zoom</span> : null}
          </button>
          {images.length > 1 ? (
            <div className="sl-pd-thumbs" role="group" aria-label="Product photos">
              {images.slice(0, 6).map((src, i) => (
                <button
                  type="button"
                  key={src}
                  aria-label={`Show photo ${i + 1}`}
                  data-active={i === img}
                  onClick={() => setImg(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="sl-pd-info">
          {category ? <span className="sl-kicker">{category.name}</span> : null}
          <h1 className="sl-pd-title">{title}</h1>
          {product.subtitle ? <p className="sl-pd-sub">{product.subtitle}</p> : null}
          <div className="sl-pd-price">
            <strong>Price on request</strong>
            <span>Bulk &amp; project rates available</span>
          </div>

          {list.length ? (
            <ul className="sl-pd-features">
              {list.map((f) => (
                <li key={f}>
                  <span aria-hidden="true">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="sl-qty-wrap">
            <span className="sl-label">Quantity</span>
            <div className="sl-qty">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>
                +
              </button>
            </div>
          </div>

          <a
            className="sb-btn sb-btn-wa sl-pd-cta"
            href={whatsappLink(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get price on WhatsApp
          </a>
          <a className="sl-pd-call" href={SITLINE.phoneHref}>
            or call {SITLINE.phoneDisplay} →
          </a>

          <div className="sl-trust">
            <div>
              <b>Direct</b>From the manufacturer
            </div>
            <div>
              <b>Pan-India</b>Shipping to your city
            </div>
            <div>
              <b>See it live</b>At our Rohtak showroom
            </div>
          </div>
        </div>
      </section>

      {zoom && images[img] ? (
        <div className="sl-lightbox" role="dialog" aria-modal="true" aria-label={`${title} photos`} onClick={() => setZoom(false)}>
          <button type="button" className="sl-lb-close" aria-label="Close" onClick={() => setZoom(false)}>
            ×
          </button>
          {images.length > 1 ? (
            <button
              type="button"
              className="sl-lb-nav sl-lb-prev"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
            >
              ‹
            </button>
          ) : null}
          <img src={images[img]} alt={`${title} — view ${img + 1} of ${images.length}`} onClick={(e) => e.stopPropagation()} />
          {images.length > 1 ? (
            <button
              type="button"
              className="sl-lb-nav sl-lb-next"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
            >
              ›
            </button>
          ) : null}
          <span className="sl-lb-count">
            {img + 1} / {images.length}
          </span>
        </div>
      ) : null}

      <section className="sl-tabs-sec">
        <div className="sl-tabs" role="tablist" aria-label="Product details">
          {TABS.map((t) => (
            <button
              type="button"
              role="tab"
              key={t.key}
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "desc" ? (
          <div className="sl-tab-copy">
            {product.description ? (
              product.description.split("\n").filter(Boolean).map((p) => <p key={p}>{p}</p>)
            ) : (
              <p>Ask us on WhatsApp for details, photos and videos of this piece.</p>
            )}
          </div>
        ) : null}
        {tab === "size" ? (
          <div className="sl-specs">
            <div>
              <span>Size</span>
              {confirm(text(meta, "dimensions"))}
            </div>
            <div>
              <span>Finish</span>
              {confirm(text(meta, "finish"))}
            </div>
            <div>
              <span>Material</span>
              {confirm(text(meta, "material"))}
            </div>
            <div>
              <span>Customisation</span>
              {confirm(text(meta, "customisation"))}
            </div>
          </div>
        ) : null}
        {tab === "ship" ? (
          <div className="sl-tab-copy">
            <p>
              <strong>Showroom pickup</strong> — collect from our Rohtak showroom.
            </p>
            <p>
              <strong>Pan-India delivery</strong> — shipped to your city; charges and timeline shared on enquiry.
            </p>
            <p>
              <strong>Bulk &amp; projects</strong> — delivery and installation planned with you.
            </p>
          </div>
        ) : null}
      </section>

      {related.length ? (
        <section className="sl-related">
          <div className="sl-page-title-row">
            <h2 className="sl-h2">
              More from
              <br />
              the showroom.
            </h2>
            <LocalizedClientLink href="/store" className="sb-view-all">
              View all →
            </LocalizedClientLink>
          </div>
          <div className="sl-grid">
            {related.map((p) => (
              <LocalizedClientLink key={p.id} href={`/products/${p.handle}`} className="sl-card">
                <div className="sl-card-photo">
                  {(p.thumbnail || p.images?.[0]?.url) ? (
                    <img src={(p.thumbnail || p.images?.[0]?.url) as string} alt={p.title ?? ""} loading="lazy" />
                  ) : null}
                </div>
                <div className="sl-card-body">
                  {p.categories?.[0]?.name ? <span className="sl-card-cat">{p.categories[0].name}</span> : null}
                  <span className="sl-card-title">{p.title}</span>
                  <span className="sl-card-price">Price on request</span>
                </div>
              </LocalizedClientLink>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
