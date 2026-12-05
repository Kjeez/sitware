import { HttpTypes } from "@medusajs/types"

import { listProducts } from "@lib/data/products"

/** Fields for product tiles: the thumbnail is enough, so the lists stay light. */
export const LIST_FIELDS = "*categories,+thumbnail,+created_at"

/**
 * Every product for a country. The store API returns at most 100 per request, so this pages until
 * the whole catalogue is in (capped at 1,000 products).
 */
export async function listAllProducts(
  countryCode: string,
  options: { categoryId?: string; fields?: string } = {}
): Promise<HttpTypes.StoreProduct[]> {
  const products: HttpTypes.StoreProduct[] = []
  for (let page = 1, more = true; more && page <= 10; page++) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode,
      queryParams: {
        limit: 100,
        fields: options.fields ?? LIST_FIELDS,
        ...(options.categoryId ? { category_id: [options.categoryId] } : {}),
      },
    })
    products.push(...response.products)
    more = nextPage !== null
  }
  return products
}
