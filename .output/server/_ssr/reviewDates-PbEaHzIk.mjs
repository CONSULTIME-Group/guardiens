import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reviewDates-PbEaHzIk.js
/**
* Lot J2d (14/10/2026) : dates d'un avis, CGU 9.7.
*
* « Les avis d'un profil sont présentés du plus récent au plus ancien, quelle
* que soit leur note. Chaque avis indique sa date et la période de la garde
* concernée. » Logique pure, testée par src/__tests__/j2d/.
*
* Les dates de la garde viennent toujours d'une lecture déjà faite
* (public_profile_reviews renvoie sit_start_date et sit_end_date) ou d'une
* seule lecture groupée par liste (review_sit_periods), jamais d'une lecture
* par avis.
*/
/** Premier jour du mois écrit « 1er », comme en français courant. */
var fmt = (d, pattern) => format(d, pattern, { locale: fr }).replace(/^1(?=\s|$)/, "1er");
var parseDay = (value) => {
	if (!value) return null;
	const day = String(value).slice(0, 10);
	const d = /* @__PURE__ */ new Date(`${day}T12:00:00`);
	return Number.isNaN(d.getTime()) ? null : d;
};
/** « Garde du 3 au 10 août 2026 », « Garde du 28 juillet au 4 août 2026 », « Garde du 3 août 2026 ». */
function reviewSitPeriodLabel(start, end) {
	const s = parseDay(start);
	const e = parseDay(end) ?? s;
	if (!s || !e) return null;
	const endLabel = fmt(e, "d MMMM yyyy");
	if (s.getTime() === e.getTime()) return `Garde du ${endLabel}`;
	return `Garde du ${s.getFullYear() !== e.getFullYear() ? fmt(s, "d MMMM yyyy") : s.getMonth() !== e.getMonth() ? fmt(s, "d MMMM") : fmt(s, "d")} au ${endLabel}`;
}
/** « Avis du 12 août 2026 » (date de dépôt, created_at). */
function reviewDepositLabel(createdAt) {
	const d = new Date(createdAt);
	if (Number.isNaN(d.getTime())) return "";
	return `Avis du ${fmt(d, "d MMMM yyyy")}`;
}
/** Les deux mentions d'un avis : période de la garde (si l'avis porte sur une garde) et date de dépôt. */
function reviewDateParts(review) {
	return {
		period: reviewSitPeriodLabel(review.sit_start_date, review.sit_end_date),
		deposit: reviewDepositLabel(review.created_at)
	};
}
/** Une ligne : « Garde du 3 au 10 août 2026 · Avis du 12 août 2026 ». */
function reviewDatesLine(review) {
	const { period, deposit } = reviewDateParts(review);
	return [period, deposit].filter(Boolean).join(" · ");
}
/** Du plus récent au plus ancien, quelle que soit la note (copie, entrée intacte). */
function sortReviewsNewestFirst(reviews) {
	return [...reviews].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
/** Pose sit_start_date et sit_end_date sur chaque avis à partir d'une lecture groupée. */
function attachSitPeriods(reviews, rows) {
	const byId = /* @__PURE__ */ new Map();
	for (const row of rows ?? []) if (row?.review_id) byId.set(row.review_id, row);
	return reviews.map((r) => {
		const row = byId.get(r.id);
		const own = r;
		return {
			...r,
			sit_start_date: row?.sit_start_date ?? own.sit_start_date ?? null,
			sit_end_date: row?.sit_end_date ?? own.sit_end_date ?? null
		};
	});
}
//#endregion
export { sortReviewsNewestFirst as i, reviewDateParts as n, reviewDatesLine as r, attachSitPeriods as t };
