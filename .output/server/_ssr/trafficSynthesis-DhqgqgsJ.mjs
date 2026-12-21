import { t as require_jsx_runtime } from "../_libs/react2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/trafficSynthesis-DhqgqgsJ.js
var import_jsx_runtime = require_jsx_runtime();
function TabSynthesis({ phrase, kpis, testid }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border border-primary/25 bg-primary/5 p-4 space-y-3",
		"data-testid": testid,
		"aria-label": "Synthèse",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-primary",
				children: "En une phrase"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-base font-medium leading-snug text-foreground",
				children: phrase
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "grid grid-cols-3 gap-2",
				children: kpis.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-card p-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-[11px] text-muted-foreground",
							children: k.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-heading text-xl font-semibold tabular-nums text-foreground",
							children: k.value
						}),
						k.hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "text-[11px] text-muted-foreground",
							children: k.hint
						})
					]
				}, k.label))
			})
		]
	});
}
var fmt = (n) => new Intl.NumberFormat("fr-FR").format(n);
var plural = (n, one, many) => `${fmt(n)} ${n > 1 ? many : one}`;
/** « 26 inscrits depuis le 12/11 (4 jours), 26 avec une source. La recherche naturelle en amène 9, Facebook 7. » */
function leadsPhrase(channels, periodPhrase) {
	const signups = channels.reduce((s, c) => s + c.signups, 0);
	const known = channels.filter((c) => c.channel !== "inconnu");
	const knownSignups = known.reduce((s, c) => s + c.signups, 0);
	const head = `${plural(signups, "inscrit", "inscrits")} ${periodPhrase}, ${fmt(knownSignups)} avec une source enregistrée.`;
	const top = known.filter((c) => c.signups > 0).sort((a, b) => b.signups - a.signups).slice(0, 3);
	if (top.length === 0) return head;
	const [first, ...rest] = top;
	return `${head} ${[`${first.label} en amène ${fmt(first.signups)}`, ...rest.map((c) => `${c.label} ${fmt(c.signups)}`)].join(", ")}.`;
}
function totalVisits(channels) {
	return channels.reduce((s, c) => s + c.visits, 0);
}
/** « Sur 210 inscriptions démarrées en 7 jours, 70 comptes créés (33 %). 30 membres ont fait une première action. » */
function funnelPhrase(started, accounts, firstAction, periodPhrase) {
	const rate = started > 0 ? Math.min(100, Math.round(accounts / started * 100)) : 0;
	return `Sur ${plural(started, "inscription démarrée", "inscriptions démarrées")} ${periodPhrase}, ${plural(accounts, "compte créé", "comptes créés")} (${rate} %). ${plural(firstAction, "membre a fait", "membres ont fait")} une première action.`;
}
/** « 482 clics Google sur 29 jours (+16,4 %), 475 hors marque. 2 actions faites, prochaine relecture le 13/12. » */
function seoPhrase(input) {
	const delta = input.previousClicks && input.previousClicks > 0 ? ` (${((input.clicks - input.previousClicks) / input.previousClicks * 100).toLocaleString("fr-FR", {
		maximumFractionDigits: 1,
		signDisplay: "always"
	})} %)` : "";
	const head = `${plural(input.clicks, "clic Google", "clics Google")} sur ${input.period}${delta}, ${fmt(input.nonBrand)} hors marque.`;
	if (input.treated === 0) return head;
	return `${head} ${plural(input.treated, "action faite", "actions faites")}${input.nextReview ? `, prochaine relecture le ${input.nextReview}` : ""}.`;
}
//#endregion
export { totalVisits as a, seoPhrase as i, funnelPhrase as n, leadsPhrase as r, TabSynthesis as t };
