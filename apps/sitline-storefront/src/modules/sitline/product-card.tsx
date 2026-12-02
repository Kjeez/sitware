/* eslint-disable @next/next/no-img-element -- product photos come from the Medusa file store */
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** One product tile for the SITLINE shop. Prices are never shown: every product is "Price on request". */
export default function SitlineProductCard({ product }: { product: HttpTypes.StoreProduct }) {
  const image = product.thumbnail || product.images?.[0]?.url
  const category = product.categories?.[0]?.name
  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="sl-card" data-testid="product-wrapper">
      <div className="sl-card-photo">
        {image ? <img src={image} alt={product.title ?? "SITLINE product"} loading="lazy" /> : null}
      </div>
      <div className="sl-card-body">
        {category ? <span className="sl-card-cat">{category}</span> : null}
        <span className="sl-card-title" data-testid="product-title">
          {product.title}
        </span>
        {product.subtitle ? <span className="sl-card-note">{product.subtitle}</span> : null}
        <div className="sl-card-foot">
          <span className="sl-card-price">Price on request</span>
          <span className="sl-card-view">View →</span>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
