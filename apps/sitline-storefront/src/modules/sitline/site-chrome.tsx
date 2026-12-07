"use client"

/* eslint-disable @next/next/no-img-element -- the SITLINE logo is a small static PNG */
import { POLICY_LINKS } from "@lib/site"
import { SITLINE, whatsappLink } from "@lib/sitline"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MotionEffects from "@modules/sitware/motion-effects"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

const NAVIGATION = [
  { href: "/store", label: "Shop" },
  { href: "/#spaces", label: "Spaces" },
  { href: "/#lighting", label: "Lighting" },
  { href: "/bulk", label: "Bulk Orders" },
  { href: "/contact", label: "Visit Us" },
]

const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/store", label: "All Products" },
      { href: "/#spaces", label: "Shop by Space" },
      { href: "/#lighting", label: "Chandeliers & Lighting" },
      { href: "/bulk", label: "Bulk Orders" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/track", label: "Track Your Order" },
      { href: "/contact", label: "Contact Us" },
      { href: "/account", label: "Your Account" },
    ],
  },
]

function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .8.8-2.95-.2-.3a8.2 8.2 0 1 1 6.9 3.78Zm4.5-6.1c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.85 2.03 4.76 4.76 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.7c1.56.67 2.17.73 2.95.61.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.15-1.17-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

/** SITLINE's header, footer and floating WhatsApp button. The header hides while scrolling down. */
export default function SiteChrome({
  children,
  bagCount,
  shopping,
}: {
  children: React.ReactNode
  bagCount: number
  /** False while SITLINE is a catalogue (no cart, accounts or order tracking). */
  shopping: boolean
}) {
  const pathname = usePathname()
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      // Always visible near the top of the page; hides only while scrolling down further than that.
      setHidden((wasHidden) =>
        y < 120 ? false : y > 400 && y > lastY.current + 2 ? true : y < lastY.current - 2 ? false : wasHidden
      )
      lastY.current = y
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // A new page always starts with the header showing (the chrome stays mounted between pages).
  useEffect(() => {
    setMenuOpen(false)
    setHidden(false)
  }, [pathname])

  const headerClass = ["sw-nav", "is-sticky", "is-solid", hidden && !menuOpen ? "is-hidden" : ""].join(" ")

  return (
    <div className="sitware-site sitline-site inner-chrome">
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>
      <div className="sl-topbar">
        <span>Manufacturer · Wholesale · Retail · Pan-India Shipping</span>
        <a href={SITLINE.phoneHref}>Call / WhatsApp {SITLINE.phoneDisplay}</a>
      </div>
      <header className={headerClass}>
        <button
          type="button"
          className="sw-menu-button"
          aria-expanded={menuOpen}
          aria-controls="sw-mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <LocalizedClientLink className="sl-logo" href="/" aria-label="SITLINE home">
          <img src="/images/sitline/logo.png" alt="SITLINE" width={160} height={42} />
        </LocalizedClientLink>
        <nav className="sw-nav-links" aria-label="Main navigation">
          {NAVIGATION.map((item) => (
            <LocalizedClientLink href={item.href} key={item.label}>
              {item.label}
            </LocalizedClientLink>
          ))}
        </nav>
        <div className="sw-nav-actions">
          <a href={whatsappLink("Hi SITLINE, I'd like to know more.")} className="sl-nav-whatsapp" target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={18} /> <span>WhatsApp</span>
          </a>
          {shopping ? (
            <>
              <LocalizedClientLink href="/account" className="sw-nav-account">
                Account
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/cart"
                className="sw-bag"
                aria-label={`Cart, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
                data-testid="nav-cart-link"
              >
                Cart <span data-filled={bagCount > 0}>{bagCount}</span>
              </LocalizedClientLink>
            </>
          ) : null}
        </div>
        <nav id="sw-mobile-menu" className="sw-mobile-menu" aria-label="Mobile navigation" hidden={!menuOpen}>
          {NAVIGATION.map((item) => (
            <LocalizedClientLink href={item.href} key={item.label} onClick={() => setMenuOpen(false)}>
              {item.label}
            </LocalizedClientLink>
          ))}
          {shopping ? (
            <LocalizedClientLink href="/account" onClick={() => setMenuOpen(false)}>
              Account
            </LocalizedClientLink>
          ) : null}
        </nav>
      </header>

      <div id="page-content">{children}</div>

      <footer className="sw-footer">
        <div className="sw-footer-inner">
          <div className="sw-footer-top">
            <div className="sw-footer-intro">
              <img src="/images/sitline/logo.png" alt="SITLINE" className="sl-footer-logo" width={200} height={52} />
              <p>
                Furniture, seating, lighting and decor for offices, cafés, salons and homes — straight from the manufacturer.
              </p>
              <a href={whatsappLink("Hi SITLINE, I'd like to know more.")} className="sb-btn sb-btn-orange sb-btn-sm" target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={18} /> WhatsApp us
              </a>
            </div>
            <div className="sw-footer-columns">
              {FOOTER_COLUMNS.map((column) => (
                <div key={column.title}>
                  <h3>{column.title}</h3>
                  {column.links
                    .filter((link) => shopping || !["/track", "/account"].includes(link.href))
                    .map((link) => (
                      <LocalizedClientLink href={link.href} key={link.label}>
                        {link.label}
                      </LocalizedClientLink>
                    ))}
                </div>
              ))}
              <div>
                <h3>Showroom</h3>
                <address className="sl-footer-address">
                  {SITLINE.addressLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
                <a href={SITLINE.phoneHref}>{SITLINE.phoneDisplay}</a>
                <a href={SITLINE.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Get directions →
                </a>
                <a href={SITLINE.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram @sitline.in
                </a>
              </div>
            </div>
          </div>
          <div className="sw-footer-bottom">
            <span className="sw-footer-wordmark" data-reveal="" aria-hidden="true">
              SITLINE
            </span>
            <div className="sw-footer-meta">
              <span>© {new Date().getFullYear()} SITLINE. All rights reserved.</span>
              <nav aria-label="Store policies" className="sw-footer-legal">
                {POLICY_LINKS.map((link) => (
                  <LocalizedClientLink href={link.href} key={link.href}>
                    {link.label}
                  </LocalizedClientLink>
                ))}
              </nav>
              <span>{SITLINE.tagline}</span>
            </div>
          </div>
        </div>
      </footer>

      <a
        className="sl-whatsapp-float"
        href={whatsappLink("Hi SITLINE, I'd like to know more.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp, ${SITLINE.phoneDisplay}`}
      >
        <WhatsAppIcon size={28} />
      </a>
      <MotionEffects />
    </div>
  )
}
