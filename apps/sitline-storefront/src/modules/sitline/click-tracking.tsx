"use client"

import { useEffect } from "react"

type GtagWindow = Window & { dataLayer?: unknown[] }

// Sends a GA4 event through the Google tag (dataLayer) in the gtag() argument format.
function track(name: string, params: Record<string, string>) {
  const w = window as GtagWindow
  w.dataLayer = w.dataLayer || []
  // gtag() pushes the `arguments` object, which is what the Google tag expects.
  ;(function (..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments)
  })("event", name, params)
}

function classify(href: string): string | null {
  if (href.startsWith("tel:")) return "phone_click"
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\b/.test(href)) return "whatsapp_click"
  if (/^https?:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/.test(href)) {
    return "directions_click"
  }
  return null
}

/** Fires phone_click, whatsapp_click and directions_click events for GA4 lead tracking. */
export default function ClickTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link) return
      const name = classify(link.getAttribute("href") || "")
      if (name) {
        track(name, { link_url: link.href, page_path: window.location.pathname })
      }
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [])

  return null
}
