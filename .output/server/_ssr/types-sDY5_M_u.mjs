//#region node_modules/.nitro/vite/services/ssr/assets/types-sDY5_M_u.js
var PUBLIC_ASSOCIATION_COLUMNS = "id, slug, name, association_type, city, postal_code, departement_code, departement_name, departement_slug, species, description, needs, website_url, facebook_url, instagram_url, donation_url, adoption_url, volunteer_url, photos, photo_credit, photos_authorized, verified_at, updated_at, logo_url, tagline, founded_year, key_figures, press, needs_details, siren, legal_form, address";
var normalizePhotos = (value) => Array.isArray(value) ? value.filter((p) => p && typeof p.url === "string" && p.url.length > 0) : [];
/** Tableau JSON tolérant : une valeur non tableau devient une liste vide. */
var normalizeJsonArray = (value) => Array.isArray(value) ? value.filter(Boolean) : [];
//#endregion
export { normalizeJsonArray as n, normalizePhotos as r, PUBLIC_ASSOCIATION_COLUMNS as t };
