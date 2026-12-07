import { Metadata } from "next"
import { notFound } from "next/navigation"
import { getRegion } from "@lib/data/regions"
import { USE_MEDUSA } from "@lib/catalogue-source"
import { getProductByHandle, listRelatedProducts } from "@lib/sitline-catalogue"
import { SITE_URL } from "@lib/site"
import SitlineProductDetail from "@modules/sitline/product-detail"
import { PRODUCT_FIELDS } from "@modules/sitline/shop"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

async function getProduct(countryCode: string, handle: string) {
  if (USE_MEDUSA && !(await getRegion(countryCode))) notFound()
  const product = await getProductByHandle(countryCode, handle, PRODUCT_FIELDS)
  if (!product) notFound()
  return product
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode, handle } = await props.params
  const product = await getProduct(countryCode, handle)
  const title = `${product.title} | SITLINE`
  const description = product.description ?? product.subtitle ?? `${product.title} from SITLINE, Rohtak.`
  const image = product.thumbnail ?? product.images?.[0]?.url

  return {
    title,
    description,
    alternates: { canonical: `/${countryCode}/products/${handle}` },
    openGraph: { title, description, type: "website", images: image ? [image] : undefined },
  }
}

export default async function ProductPage(props: Props) {
  const { countryCode, handle } = await props.params
  const product = await getProduct(countryCode, handle)

  const related = await listRelatedProducts(countryCode, product, PRODUCT_FIELDS)

  return <SitlineProductDetail
      product={product}
      related={related}
      productUrl={`${SITE_URL}/${countryCode}/products/${handle}`}
    />
}
