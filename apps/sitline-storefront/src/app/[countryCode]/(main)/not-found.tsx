import { Metadata } from "next"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "Page not found | SITLINE",
  description: "This page does not exist.",
}

export default function NotFound() {
  return (
    <div className="sl-page">
      <div className="sl-empty sl-notfound">
        <h1>Page not found</h1>
        <p>The page you tried to open does not exist. Browse the showroom or head back home.</p>
        <LocalizedClientLink href="/store" className="sb-btn sb-btn-orange">
          Shop the showroom
        </LocalizedClientLink>
      </div>
    </div>
  )
}
