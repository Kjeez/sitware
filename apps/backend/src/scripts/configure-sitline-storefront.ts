import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createSalesChannelsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows"

const CHANNEL_NAME = "SITLINE"
const KEY_TITLE = "SITLINE storefront"

/**
 * Creates the SITLINE sales channel and its own publishable key, and writes the
 * key to apps/sitline-storefront/.env.local. It never changes the SITWARE
 * channel or key. Run: npx medusa exec ./src/scripts/configure-sitline-storefront.ts
 */
export default async function configureSitlineStorefront({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  const { data: channels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
    filters: { name: CHANNEL_NAME },
  })
  let channelId = channels[0]?.id
  if (!channelId) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: CHANNEL_NAME, description: "SITLINE furniture, lighting and decor storefront" }] },
    })
    channelId = result[0].id
  }

  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["id", "token", "revoked_at", "sales_channels.id"],
    filters: { title: KEY_TITLE, type: "publishable" },
  })
  let key = keys.find((k) => !k.revoked_at) as
    | { id: string; token: string; sales_channels?: { id: string }[] }
    | undefined
  if (!key) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: KEY_TITLE, type: "publishable", created_by: "sitline-setup" }] },
    })
    key = { id: result[0].id, token: result[0].token, sales_channels: [] }
  }
  if (!key.sales_channels?.some((c) => c?.id === channelId)) {
    await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: key.id, add: [channelId] } })
  }

  // Share the existing warehouse (and its India delivery and COD/Razorpay setup) until SITLINE gets
  // its own Rohtak stock location. Run setup-checkout first so the warehouse exists.
  const { data: locations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name", "sales_channels.id"],
    filters: { name: "Sitware Warehouse" },
  })
  const location = locations[0]
  if (!location) {
    logger.warn("No \"Sitware Warehouse\" stock location yet: run setup-checkout, then re-run this script.")
  } else if (!location.sales_channels?.some((c) => c?.id === channelId)) {
    await linkSalesChannelsToStockLocationWorkflow(container).run({ input: { id: location.id, add: [channelId] } })
    logger.info("Linked the SITLINE channel to the warehouse for shipping.")
  }

  // Local development: write the key to the storefront's .env.local. On a server (Docker) that file
  // does not exist, so the key is printed instead and goes into the hosting provider's settings.
  const envPath = path.resolve(process.cwd(), "../sitline-storefront/.env.local")
  const variable = "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY"
  try {
    const existing = await readFile(envPath, "utf8").catch(() => "")
    const line = `${variable}=${key.token}`
    const pattern = new RegExp(`^${variable}=.*$`, "m")
    const updated = pattern.test(existing)
      ? existing.replace(pattern, () => line)
      : `${existing.trimEnd()}\n${line}\n`.trimStart()
    await writeFile(envPath, updated)
    logger.info(`Publishable key written to ${envPath}.`)
  } catch {
    logger.info("No local storefront folder here: get the key with SALES_CHANNEL=SITLINE and print-storefront-env.")
  }
  logger.info(`SITLINE sales channel (${channelId}) and publishable key ready.`)
}
