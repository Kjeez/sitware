/* eslint-disable @next/next/no-img-element -- static showroom photo, matching the SITLINE homepage */
import { Metadata } from "next"

import { SITLINE, whatsappLink } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const metadata: Metadata = {
  title: "Visit & contact | SITLINE",
  description:
    "Visit the SITLINE furniture, seating and lighting showroom in Rohtak, or reach us on WhatsApp or by phone.",
}

const CONTACTS = [
  {
    href: whatsappLink("Hi SITLINE, I'd like to know more."),
    title: "WhatsApp",
    text: "Photos, prices and quick answers.",
    value: SITLINE.phoneDisplay,
    tone: "wa",
    icon: <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />,
  },
  {
    href: SITLINE.phoneHref,
    title: "Call",
    text: "Talk to the team directly.",
    value: SITLINE.phoneDisplay,
    tone: "orange",
    icon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  },
  {
    href: SITLINE.instagramUrl,
    title: "Instagram",
    text: "New arrivals and showroom reels.",
    value: "@sitline.in",
    tone: "white",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" />
      </>
    ),
  },
]

const FAQS = [
  {
    q: "Do you ship outside Rohtak?",
    a: "Yes — we ship pan-India. Share your city on WhatsApp and we'll confirm charges and timeline.",
  },
  {
    q: "Can I order just one piece?",
    a: "Yes. We sell retail as well as wholesale, so a single chair is as welcome as a full fit-out.",
  },
  {
    q: "Can you customise size, fabric or colour?",
    a: "Many pieces can be made in your size, fabric and finish — especially salon chairs, tables and wardrobes. Ask us for the item you like.",
  },
  {
    q: "How do I get prices?",
    a: "Prices are shared on request. WhatsApp us the product photo or name and quantity, and we'll reply with the price.",
  },
]

export default function ContactPage() {
  return (
    <div className="sl-page">
      <section className="sl-visit-hero">
        <div className="sl-visit-copy">
          <p className="sl-crumbs">
            <LocalizedClientLink href="/">Home</LocalizedClientLink> / <span>Visit Us</span>
          </p>
          <span className="sl-kicker">Visit the showroom</span>
          <h1 className="sl-h1">
            Come see it
            <br />
            <em>in person.</em>
          </h1>
          <p className="sl-lede sl-lede-wide">
            Sit in the chairs, see the chandeliers lit up, and talk to us about your space — all under one roof in
            Rohtak.
          </p>
          <address>
            {SITLINE.addressLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </address>
          <div className="sb-actions">
            <a href={SITLINE.mapsUrl} className="sb-btn sb-btn-orange" target="_blank" rel="noopener noreferrer">
              Get directions →
            </a>
            <a href={SITLINE.phoneHref} className="sb-btn sb-btn-outline">
              Call us
            </a>
          </div>
        </div>
        <img src="/images/sitline/visit.webp" alt="Inside the SITLINE showroom" />
      </section>

      <section className="sl-section" aria-labelledby="talk-title">
        <h2 id="talk-title" className="sl-h2">
          Talk to us.
        </h2>
        <div className="sl-contact-tiles">
          {CONTACTS.map((c) => (
            <a
              key={c.title}
              href={c.href}
              className="sl-contact-tile"
              {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <span className="sl-contact-icon" data-tone={c.tone}>
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {c.icon}
                </svg>
              </span>
              <strong>{c.title}</strong>
              <span>{c.text}</span>
              <em>{c.value}</em>
            </a>
          ))}
        </div>
      </section>

      <section className="sl-visit-info">
        <div className="sl-hours">
          <h2>Showroom hours</h2>
          <dl>
            <div>
              <dt>Mon – Sat</dt>
              <dd>[to confirm]</dd>
            </div>
            <div>
              <dt>Sunday</dt>
              <dd>[to confirm]</dd>
            </div>
          </dl>
          <p>Coming with a team or a big list? WhatsApp us first and we&apos;ll keep options ready.</p>
        </div>

        <div className="sl-faq">
          <span className="sl-kicker">Quick answers</span>
          {FAQS.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
