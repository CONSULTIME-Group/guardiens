//#region node_modules/.nitro/vite/services/ssr/assets/publicOpenSits-BpSNlKH4.js
/**
* Période d'une garde pour un visiteur non connecté (lot RGPD1, 08/12/2026).
*
* Les dates exactes d'une annonce ouverte sont réservées aux membres
* connectés : publiées et indexées, elles signalaient une maison vide à des
* dates connues. Le visiteur voit la période (« fin décembre 2026 ») et une
* durée arrondie (« environ 2 semaines »).
*
* Même découpage que get_public_sit (migration 0200) : jours 1 à 10 « début »,
* 11 à 20 « mi- », 21 et plus « fin ».
*/
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
function ymd(value) {
	if (!value) return null;
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
	return m ? {
		y: +m[1],
		m: +m[2],
		d: +m[3]
	} : null;
}
/** « fin décembre 2026 », à partir de la date de début. */
function periodFromStart(start) {
	const s = ymd(start);
	if (!s) return null;
	return `${s.d <= 10 ? "début " : s.d <= 20 ? "mi-" : "fin "}${MONTHS[s.m - 1]} ${s.y}`;
}
/** Durée arrondie, sans jamais permettre de retrouver les dates exactes. */
function roughDuration(days) {
	if (!days || days < 1) return null;
	if (days <= 3) return "quelques jours";
	if (days <= 10) return "environ une semaine";
	if (days <= 24) return `environ ${Math.round(days / 7)} semaines`;
	if (days <= 45) return "environ un mois";
	return `environ ${Math.round(days / 30)} mois`;
}
/** « Fin décembre 2026 · environ 2 semaines ». */
function publicPeriodLabel(period, days) {
	if (!period) return null;
	const head = period.charAt(0).toUpperCase() + period.slice(1);
	const dur = roughDuration(days);
	return dur ? `${head} · ${dur}` : head;
}
/** Nombre de jours inclusifs entre deux dates « AAAA-MM-JJ ». */
function inclusiveDays(start, end) {
	const s = ymd(start);
	const e = ymd(end);
	if (!s || !e) return null;
	const a = Date.UTC(s.y, s.m - 1, s.d);
	const b = Date.UTC(e.y, e.m - 1, e.d);
	return Math.round((b - a) / 864e5) + 1;
}
/** Libellé visiteur à partir des dates, pour les listes lues côté client. */
function visitorPeriodFromDates(start, end) {
	return publicPeriodLabel(periodFromStart(start), inclusiveDays(start, end));
}
/**
* Lot RGPD2 (08/12/2026) : lecture publique des annonces ouvertes.
*
* Un visiteur lit les annonces dans la vue public_open_sits (migration 0211),
* jamais dans la table sits : la vue rend une période à la place des dates
* exactes. period_start est le dernier jour de la tranche du début (10, 20 ou
* fin du mois), period_end y ajoute la durée réelle ; visitorPeriodFromDates
* donne donc le même libellé (« Fin décembre 2026 · environ 2 semaines »).
*
* Règle : une date lue ici s'affiche par visitorPeriodFromDates, jamais en
* date exacte. Les membres connectés gardent les dates exactes là où ils
* lisent la table sits (recherche, fiche, tableau de bord).
*/
var PUBLIC_OPEN_SITS = "public_open_sits";
/** Colonnes de date renommées : la forme des lignes reste celle de sits. */
var PERIOD_AS_DATES = "start_date:period_start, end_date:period_end";
/** Colonnes de la liste des annonces (SearchSitter, préchargement HTML) lues par un visiteur. */
var VISITOR_OPEN_SIT_COLUMNS = `id, user_id, property_id, title, slug, status, city, country, departement_code, ${PERIOD_AS_DATES}, created_at, published_at, unpublished_at, environments, is_urgent, cover_photo_url, accepting_applications, max_applications, property`;
/**
* Annonce ouverte, même règle qu'applyOpenSitFilter : candidatures acceptées
* et fin à venir, lue sur la vraie date de fin (has_ended, jour de Paris).
*/
function applyOpenPublicSitFilter(q) {
	return q.not("accepting_applications", "is", false).eq("has_ended", false);
}
/** Libellé d'une annonce lue dans la vue publique. */
function publicSitPeriod(start, end) {
	return visitorPeriodFromDates(start, end);
}
//#endregion
export { publicPeriodLabel as a, applyOpenPublicSitFilter as i, PUBLIC_OPEN_SITS as n, publicSitPeriod as o, VISITOR_OPEN_SIT_COLUMNS as r, visitorPeriodFromDates as s, PERIOD_AS_DATES as t };
