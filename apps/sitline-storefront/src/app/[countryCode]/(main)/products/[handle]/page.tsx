import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { SITE_URL } from "@lib/site"
import SitlineProductDetail from "@modules/sitline/product-detail"
import { PRODUCT_FIELDS } from "@modules/sitline/shop"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

async function getProduct(countryCode: string, handle: string) {
  const region = await getRegion(countryCode)
  if (!region) notFound()
  const product = await listProducts({
    countryCode,
    queryParams: { handle, fields: PRODUCT_FIELDS },
  }).then(({ response }) => response.products[0])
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

  const categoryId = product.categories?.[0]?.id
  const related = await listProducts({
    countryCode,
    queryParams: {
      limit: 4,
      fields: PRODUCT_FIELDS,
      ...(categoryId ? { category_id: [categoryId] } : {}),
    },
  })
    .then(({ response }) => response.products.filter((p) => p.id !== product.id).slice(0, 3))
    .catch(() => [])

  return <SitlineProductDetail
      product={product}
      related={related}
      productUrl={`${SITE_URL}/${countryCode}/products/${handle}`}
    />
}
