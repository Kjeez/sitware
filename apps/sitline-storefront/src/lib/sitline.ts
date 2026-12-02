/** SITLINE showroom and contact details used across the storefront. */
export const SITLINE = {
  name: "SITLINE",
  tagline: "Furniture. Seating. Interiors.",
  phoneDisplay: "+91 74049 74577",
  phoneHref: "tel:+917404974577",
  whatsappNumber: "917404974577",
  addressLines: [
    "400 m from Radha Soami Satsang Marg,",
    "towards Jind Chowk, near Beri Wala Bagh,",
    "Rohtak, Haryana 124001",
  ],
  mapsUrl: "https://maps.app.goo.gl/5ayo3d6sc42wU7BK8",
  instagramUrl: "https://www.instagram.com/sitline.in/",
} as const

/** A WhatsApp chat link, optionally with a prefilled message. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${SITLINE.whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
