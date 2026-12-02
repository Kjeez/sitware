import { SITLINE, whatsappLink } from "@lib/sitline"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "SITLINE | Visiting Card",
  description:
    "SITLINE, Rohtak: office, café, salon, lighting and decor. Visit the showroom, WhatsApp us, call or explore the website.",
}

const CATEGORIES = [
  { label: "OFFICE", img: "/images/sitline/offices.webp", msg: "Hi SITLINE, I am looking for office furniture." },
  { label: "CAFÉ", img: "/images/sitline/cafes.webp", msg: "Hi SITLINE, I am looking for café furniture." },
  { label: "SALON", img: "/images/sitline/salons.webp", msg: "Hi SITLINE, I am looking for salon furniture." },
  { label: "DÉCOR", img: "/images/sitline/decor.webp", msg: "Hi SITLINE, I am looking for décor." },
]

const css = `
.sl-card{min-height:100vh;background:linear-gradient(180deg,#e8650a 0,#ff7a1a 140px,#ff7a1a 100%);color:#0f0f0f;font-family:var(--font-poppins),system-ui,sans-serif;font-weight:500;padding:28px 16px 40px}
.sl-card *{box-sizing:border-box}
.sl-card .wrap{max-width:440px;margin:0 auto;display:flex;flex-direction:column;gap:22px}
.sl-card h1{margin:0;text-align:center;font-weight:800;font-size:44px;line-height:1;letter-spacing:1px}
.sl-card .sub{margin:10px 0 0;text-align:center;font-weight:600;font-size:12.5px;letter-spacing:.9px;text-transform:uppercase}
.sl-card .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.sl-card .cat{display:flex;flex-direction:column;gap:8px;text-align:center;text-decoration:none;color:#0f0f0f;min-width:0}
.sl-card .cat img{display:block;width:100%;aspect-ratio:1/.56;object-fit:cover;border-radius:20px;background:#d9680f}
.sl-card .cat span{font-weight:700;font-size:17px;letter-spacing:.3px}
.sl-card .wide{grid-column:1/-1}
.sl-card .wide img{aspect-ratio:900/378}
.sl-card .btns{display:flex;flex-direction:column;gap:12px}
.sl-card .b{display:flex;align-items:center;justify-content:center;gap:12px;background:#0f0f0f;color:#fff;text-decoration:none;border-radius:14px;padding:17px 18px;font-weight:600;font-size:18px;min-height:58px}
.sl-card .b svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sl-card .b small{font-weight:500;font-size:13px;opacity:.7}
.sl-card .b.wa svg{stroke:#25d366}
.sl-card .b.web{background:#fff;color:#0f0f0f}
.sl-card .b:focus-visible,.sl-card .cat:focus-visible{outline:3px solid #fff;outline-offset:3px}
.sl-card .ft{text-align:center;font-weight:600;font-size:12.5px;line-height:1.6}
`

export default function CardPage() {
  return (
    <div className="sl-card">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="wrap">
        <header>
          <h1>SITLINE</h1>
          <p className="sub">Seating &bull; Furniture &bull; Interiors</p>
        </header>

        <section className="grid">
          {CATEGORIES.map((c) => (
            <a key={c.label} className="cat" href={whatsappLink(c.msg)} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt={c.label} loading="lazy" />
              <span>{c.label}</span>
            </a>
          ))}
          <a className="cat wide" href={whatsappLink("Hi SITLINE, I am looking for lighting.")} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sitline/chandelier-band.webp" alt="Lighting" loading="lazy" />
            <span>LIGHTING</span>
          </a>
        </section>

        <nav className="btns">
          <a className="b" href={SITLINE.mapsUrl} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></svg>
            Visit Our Showroom
          </a>
          <a className="b wa" href={whatsappLink("Hi SITLINE, I want to enquire about furniture.")} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.2A8.5 8.5 0 1 1 21 12z" /></svg>
            WhatsApp Enquiry
          </a>
          <a className="b" href={SITLINE.phoneHref}>
            <svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
            Call <small>{SITLINE.phoneDisplay}</small>
          </a>
          <a className="b" href={SITLINE.instagramUrl} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>
            Explore Instagram
          </a>
          <Link className="b web" href="/">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
            Visit Our Website
          </Link>
        </nav>

        <footer className="ft">
          <b>Manufacturer &bull; Importer &bull; Wholesale &amp; Retail</b>
          <br />
          Near Beri Wala Bagh, towards Jind Chowk, Rohtak, Haryana 124001
          <br />
          Pan-India shipping
        </footer>
      </div>
    </div>
  )
}
