//#region node_modules/.nitro/vite/services/ssr/assets/ownSitAccess-DlmU5N-H.js
/**
* Lot X3a (13/10/2026), constat A-04 : l'auteur ouvre ses propres annonces
* expirées et annulées.
*
* get_public_sit ne rendait que les statuts publics (et le brouillon à son
* auteur) : l'auteur d'une annonce expirée ou annulée était renvoyé vers
* /sits avec « Elle a été retirée ou annulée », y compris depuis une
* notification « Nouvelle candidature » (31 notifications vers 9 annonces
* expirées, base du 13/10/2026). La migration X3a élargit la RPC ; en
* attendant, SitDetail relit la ligne de l'auteur sous sa propre RLS.
*/
/** Mêmes colonnes que get_public_sit, pour un rendu identique. */
var OWN_SIT_COLUMNS = "id, slug, user_id, property_id, status, title, city, country, start_date, end_date, environments, daily_routine, open_to, accepting_applications, max_applications, specific_expectations, owner_message, flexible_dates, flexibility_notes, accepts_sitter_pets, accepts_sitter_children, published_at, cover_photo_url";
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Même règle que get_public_sit : un uuid vise id, sinon slug. */
function ownSitLookupColumn(param) {
	return UUID_RE.test(param) ? "id" : "slug";
}
/**
* Encart affiché à l'auteur d'une annonce close : ce qu'elle est devenue,
* ce qu'il retrouve sur la page, ce qu'il peut faire ensuite.
*/
function closedSitNotice(status) {
	switch (String(status)) {
		case "expired": return {
			title: "Cette annonce est arrivée à échéance",
			body: "Ses dates sont passées. Les candidatures reçues restent lisibles ci-dessous, et vous pouvez republier l'annonce avec de nouvelles dates.",
			canRepublish: true
		};
		case "cancelled": return {
			title: "Cette garde est annulée",
			body: "L'historique des candidatures reste lisible ci-dessous. Pour un nouveau départ, republiez l'annonce avec de nouvelles dates.",
			canRepublish: true
		};
		default: return null;
	}
}
//#endregion
export { closedSitNotice as n, ownSitLookupColumn as r, OWN_SIT_COLUMNS as t };
