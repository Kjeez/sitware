import { IS_STAGING, NOINDEX } from "@lib/site"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import Script from "next/script"
import { Geist, Geist_Mono, Newsreader, Poppins } from "next/font/google"
import "styles/globals.css"
import ClickTracking from "@modules/sitline/click-tracking"

// Self-hosted at build time; the storefront exposes them as CSS variables.
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" })
const mono = Geist_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-geist-mono",
  display: "swap",
})
const serif = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
})

// Google tag / Tag Manager container for SITLINE (GA4 + click events). Skipped on staging so test
// traffic never reaches analytics. Override with NEXT_PUBLIC_GTM_ID if the container changes.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-53JHHMDJ"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: "SITLINE | Furniture. Seating. Interiors.",
  description:
    "SITLINE, Rohtak: furniture, seating, lighting and decor for offices, cafés, salons and homes. Manufacturer, wholesale and retail with pan-India shipping.",
  openGraph: { siteName: "SITLINE", locale: "en_IN", type: "website" },
  // NEXT_PUBLIC_STAGING=true keeps a staging deployment out of search results entirely.
  ...(IS_STAGING ? { robots: NOINDEX } : {}),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${sans.variable} ${mono.variable} ${serif.variable} ${poppins.variable}`}
    >
      <body>
        {!IS_STAGING && GTM_ID ? (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        ) : null}
        {!IS_STAGING && GTM_ID ? <ClickTracking /> : null}
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
