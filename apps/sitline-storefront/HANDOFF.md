# SITLINE storefront — handoff to Claude Code

Read this first, then the repo's CLAUDE.md / AGENTS.md.

## What this is
`apps/sitline-storefront` is the SITLINE (furniture, seating, lighting, decor showroom, Rohtak) storefront.
Next.js 15 + Medusa 2.21 in the pnpm/turbo monorepo. Run with `pnpm sitline:dev` (port 8001).
SITLINE is a separate brand from SITWARE (same company), with its own sales channel and publishable key,
created by `apps/backend/src/scripts/configure-sitline-storefront.ts`.

## Rules
- Brand name is SITLINE. Phone/WhatsApp +91 74049 74577. Use "Jind Chowk" (not "Jind Rd").
- Every product is "Price on request" with a WhatsApp CTA. Never invent prices, sizes, finishes or specs;
  unknown details show "[to confirm]".
- Centre-aligned layouts where it makes sense; no hashtags in captions; don't reuse other brands' images.
- Never commit .env files. Commit/push only when the user asks.
- Design source (Claude Design artifact): https://claude.ai/artifact/XWL998z9MaweKDyqFw4S4G
  (files project/Shop.dc.html, Product.dc.html, Bulk.dc.html, Contact.dc.html, Main.dc.html).

## Done
- Shop (`/store`), product page (`/products/[handle]`), Bulk Orders (`/bulk`, WhatsApp-enquiry form), Contact (`/contact`),
  homepage, chrome, `/card`. `tsc --noEmit` and `next lint` are clean; shop/bulk/contact verified in the browser.
- SITWARE leftovers removed: workstation routes/libs/components, SITWARE images, `.bak` files; titles and checkout
  branding now say SITLINE. Remaining `modules/sitware/*` (json-ld, motion-effects, policy-page, track-order,
  business-details) and `styles/sitware.css` are shared chrome still in use.
- Catalogue imported: 104 products, 193 compressed photos, 11 categories, no prices (see `PRODUCTS.md`). Shop paging, filter and product page verified in the browser.

- Shop search + sort (`?q=&sort=`), home page with real categories and "Fresh picks", product photo zoom, WhatsApp message with product link. Verified in the browser on desktop and phone.

## Todo
- Review product names/groupings in `PRODUCTS.md`; add real details (dimensions, finish, features) in Medusa Admin metadata. Before going live run `migrate-product-images.ts` so photos move off local storage.
- Policy pages (`src/lib/policies.ts`) still hold placeholder text; real copy must come from the owner.
- Deploy: SITLINE runs without Medusa by default (catalogue mode): products and photos come from `public/catalogue/` (`catalog.json` + WebP photos), cart/account/checkout/track return 404. Vercel-only steps are in the root `DEPLOY.md`, Part 12. `CATALOGUE_SOURCE=medusa` switches back to the backend (Part 13). Edit `catalog.json` to add details; the backend import script reads the same folder.
- Later: payment gateway, showroom hours, product dimensions.
