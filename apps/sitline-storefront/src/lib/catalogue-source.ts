/**
 * Where the shop reads products from: the catalogue files in public/catalogue (default, no backend
 * needed) or the Medusa backend (CATALOGUE_SOURCE=medusa). Kept in its own file so the edge
 * middleware can import it without pulling in the catalogue data.
 */
export const USE_MEDUSA = process.env.CATALOGUE_SOURCE === "medusa"
