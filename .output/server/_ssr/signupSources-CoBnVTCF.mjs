//#region node_modules/.nitro/vite/services/ssr/assets/signupSources-CoBnVTCF.js
var SIGNUP_CHANNEL_LABELS = {
	google_ads: "Google Ads",
	facebook_ads: "Publicité Facebook",
	email: "Email",
	parrainage: "Parrainage",
	facebook: "Facebook",
	instagram: "Instagram",
	youtube: "YouTube",
	tiktok: "TikTok",
	recherche_naturelle: "Recherche naturelle",
	ia: "Assistants IA",
	autre_site: "Autre site",
	direct: "Accès direct",
	retour_membre: "Retours de membres connectés",
	inconnu: "Inconnu"
};
var signupChannelLabel = (channel) => SIGNUP_CHANNEL_LABELS[channel] ?? channel;
var SIGNUP_SOURCE_PERIODS = [
	7,
	30,
	90
];
var parisDay = (d) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "Europe/Paris",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(d);
/** Jours de Paris, bornes comprises : aujourd'hui et les (N - 1) jours d'avant. */
function signupSourceRange(days, now = /* @__PURE__ */ new Date()) {
	return {
		from: parisDay(/* @__PURE__ */ new Date(now.getTime() - (days - 1) * 864e5)),
		to: parisDay(now)
	};
}
var num = (v) => {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
};
function normalizeSignupSourceRows(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.map((r) => {
		const row = r ?? {};
		return {
			channel: String(row.channel ?? "inconnu"),
			signups: num(row.signups),
			owners: num(row.owners),
			sitters: num(row.sitters),
			boths: num(row.boths),
			google_accounts: num(row.google_accounts),
			email_accounts: num(row.email_accounts),
			members_with_published_sit: num(row.members_with_published_sit),
			published_sits: num(row.published_sits)
		};
	});
}
function totalSignupSources(rows) {
	return rows.reduce((t, r) => ({
		channel: "total",
		signups: t.signups + r.signups,
		owners: t.owners + r.owners,
		sitters: t.sitters + r.sitters,
		boths: t.boths + r.boths,
		google_accounts: t.google_accounts + r.google_accounts,
		email_accounts: t.email_accounts + r.email_accounts,
		members_with_published_sit: t.members_with_published_sit + r.members_with_published_sit,
		published_sits: t.published_sits + r.published_sits
	}), {
		channel: "total",
		signups: 0,
		owners: 0,
		sitters: 0,
		boths: 0,
		google_accounts: 0,
		email_accounts: 0,
		members_with_published_sit: 0,
		published_sits: 0
	});
}
//#endregion
export { totalSignupSources as a, signupSourceRange as i, normalizeSignupSourceRows as n, signupChannelLabel as r, SIGNUP_SOURCE_PERIODS as t };
