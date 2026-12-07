import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import { USE_MEDUSA } from "@lib/catalogue-source"
import SitlineShop from "@modules/sitline/shop"

export const metadata: Metadata = {
  title: "Shop | SITLINE",
  description: "Furniture, seating, lighting and decor from SITLINE, Rohtak. Prices on request; bulk rates available.",
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>
}) {
  const { countryCode } = await props.params
  const { category, q, sort } = await props.searchParams
  const region = USE_MEDUSA ? await getRegion(countryCode) : true

  if (!region) {
    notFound()
  }

  return <SitlineShop countryCode={countryCode} categoryHandle={category} query={q} sort={sort} />
}
