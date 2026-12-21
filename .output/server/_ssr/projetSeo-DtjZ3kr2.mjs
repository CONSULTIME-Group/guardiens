//#region node_modules/.nitro/vite/services/ssr/assets/projetSeo-DtjZ3kr2.js
/**
* Règles SEO des projets participatifs (lot SEO-2), pures et testées.
*
* - Une fiche projet a une seule adresse de référence : /projets/{slug}
*   quand le slug existe, sinon /projets/{id}.
* - Une lecture qui échoue (réseau, base) n'est jamais une absence : elle
*   répond 503 aux robots, que Prerender ne met pas en cache, au lieu d'un
*   faux 404 qui ferait sortir une fiche réelle de l'index.
*/
var SITE_ORIGIN = "https://guardiens.fr";
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(value) {
	return !!value && UUID_RE.test(value);
}
function projetPath(row) {
	return `/projets/${(typeof row.slug === "string" ? row.slug.trim() : "") || row.id}`;
}
function projetCanonicalUrl(row) {
	return `${SITE_ORIGIN}${projetPath(row)}`;
}
/** Traduit le retour d'une lecture `maybeSingle()` en état de page. */
function classifyProjetLookup(res) {
	if (!res || res.error) return { state: "error" };
	if (!res.data) return { state: "absent" };
	return {
		state: "found",
		row: res.data
	};
}
/** Statut HTTP déclaré à Prerender pour chaque état terminal. */
function projetStatusCode(state) {
	if (state === "absent") return 404;
	if (state === "error") return 503;
}
/**
* Ancienne adresse /petites-missions/{slug|uuid} d'une annonce devenue projet :
* cible permanente unique, sans paramètre de suivi.
*/
function legacyProjetRedirectTarget(row) {
	if (row.category !== "projet") return null;
	return projetPath(row);
}
/**
* Le hub /projets est indexable dès qu'un projet ouvert éligible est lu.
* Pendant le chargement ou après une erreur, il ne se déclare pas.
*/
function projetsHubSeo(p) {
	if (p.loading) return {
		ready: false,
		noindex: false
	};
	if (p.error) return {
		ready: true,
		noindex: true,
		statusCode: 503
	};
	return {
		ready: true,
		noindex: p.eligibleCount === 0
	};
}
//#endregion
export { projetCanonicalUrl as a, projetsHubSeo as c, legacyProjetRedirectTarget as i, classifyProjetLookup as n, projetPath as o, isUuid as r, projetStatusCode as s, SITE_ORIGIN as t };
