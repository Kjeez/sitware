"use client"

import { whatsappLink } from "@lib/sitline"
import { FormEvent, useState } from "react"

const SPACES = ["Office", "Café / Restaurant", "Salon / Studio", "Hotel", "Home", "Other"]
const QUANTITIES = ["5–20 pieces", "20–50 pieces", "50–100 pieces", "100+ pieces", "Full fit-out"]
const NEEDS = [
  "Office chairs",
  "Executive tables",
  "Workstations",
  "Café tables & chairs",
  "Salon chairs",
  "Sofas",
  "Storage & wardrobes",
  "Lighting",
  "Decor & plants",
]

/** Bulk enquiry form. Nothing is stored: submitting opens WhatsApp with the details written out. */
export default function BulkForm() {
  const [space, setSpace] = useState(SPACES[0])

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (name: string) => String(data.get(name) ?? "").trim()
    const needs = data.getAll("needs").map(String)

    const lines = [
      "Hi SITLINE, I have a bulk / project requirement.",
      `Setting up: ${space}`,
      value("name") && `Name: ${value("name")}`,
      value("phone") && `WhatsApp: ${value("phone")}`,
      value("city") && `City: ${value("city")}`,
      `Approx. quantity: ${value("quantity")}`,
      needs.length > 0 && `Need: ${needs.join(", ")}`,
      value("details") && `Details: ${value("details")}`,
    ].filter(Boolean)

    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener,noreferrer")
  }

  return (
    <form className="sl-bulk-form" aria-labelledby="bulk-form-title" onSubmit={send}>
      <div>
        <h2 id="bulk-form-title">Send your requirement</h2>
        <p className="sl-form-note">We usually reply on WhatsApp the same day.</p>
      </div>

      <fieldset>
        <legend>I&apos;m setting up</legend>
        <div className="sl-pills sl-pills-tight">
          {SPACES.map((label) => (
            <button
              key={label}
              type="button"
              className="sl-pill"
              aria-pressed={space === label}
              data-active={space === label}
              onClick={() => setSpace(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="sl-field-grid">
        <label className="sl-field">
          Your name
          <input name="name" type="text" placeholder="Full name" autoComplete="name" required />
        </label>
        <label className="sl-field">
          WhatsApp number
          <input name="phone" type="tel" placeholder="+91" autoComplete="tel" />
        </label>
        <label className="sl-field">
          City
          <input name="city" type="text" placeholder="e.g. Rohtak, Delhi, Jaipur" autoComplete="address-level2" />
        </label>
        <label className="sl-field">
          Approx. quantity
          <select name="quantity" defaultValue={QUANTITIES[0]}>
            {QUANTITIES.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
      </div>

      <fieldset>
        <legend>What do you need?</legend>
        <div className="sl-checks">
          {NEEDS.map((need) => (
            <label key={need}>
              <input type="checkbox" name="needs" value={need} /> {need}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="sl-field">
        Tell us more
        <textarea name="details" rows={4} placeholder="Space size, style you like, timeline, budget range…" />
      </label>

      <div className="sl-form-send">
        <button type="submit" className="sb-btn sb-btn-orange">
          Send on WhatsApp →
        </button>
        <span className="sl-form-note">Opens WhatsApp with your details filled in.</span>
      </div>
    </form>
  )
}
