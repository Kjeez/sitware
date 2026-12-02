/* eslint-disable @next/next/no-img-element -- static showroom photos, matching the SITLINE homepage */
import { Metadata } from "next"

import { SITLINE } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import BulkForm from "@modules/sitline/bulk-form"

export const metadata: Metadata = {
  title: "Bulk & project orders | SITLINE",
  description:
    "Furnishing an office, café, salon, hotel or home? Send SITLINE your requirement for designs, bulk pricing and delivery timelines.",
}

const STEPS = [
  { title: "Share your requirement", text: "Space, quantity, style and timeline." },
  { title: "Get designs & bulk pricing", text: "Options, finishes and a clear quote." },
  { title: "Made & delivered", text: "Pan-India delivery, planned with you." },
]

export default function BulkPage() {
  return (
    <div className="sl-page">
      <section className="sl-bulk-hero">
        <img src="/images/sitline/offices.webp" alt="An executive office cabin furnished by SITLINE" />
        <div className="sl-bulk-hero-shade" aria-hidden="true" />
        <div className="sl-bulk-hero-inner">
          <p className="sl-crumbs">
            <LocalizedClientLink href="/">Home</LocalizedClientLink> / <span>Bulk Orders</span>
          </p>
          <span className="sl-kicker">Bulk &amp; project orders</span>
          <h1 className="sl-h1">
            Furnish the
            <br />
            whole <em>space.</em>
          </h1>
          <p className="sl-lede sl-lede-wide">
            Offices, cafés, salons, hotels and homes — tell us what you need and we&apos;ll share designs, bulk pricing
            and delivery timelines.
          </p>
        </div>
      </section>

      <section className="sl-bulk-body">
        <BulkForm />

        <aside className="sl-bulk-side">
          <div>
            <span className="sl-kicker">How it works</span>
            <ol className="sl-steps">
              {STEPS.map((step, i) => (
                <li key={step.title}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="sl-photo-card">
            <img src="/images/sitline/salons.webp" alt="Salon chairs in the SITLINE showroom" loading="lazy" />
            <div>
              <h3>Prefer to see it first?</h3>
              <LocalizedClientLink href="/contact">Visit the showroom →</LocalizedClientLink>
            </div>
          </div>

          <div className="sl-call-card">
            <span>Rather talk?</span>
            <a href={SITLINE.phoneHref}>{SITLINE.phoneDisplay}</a>
            <p>Call or WhatsApp</p>
          </div>
        </aside>
      </section>
    </div>
  )
}
