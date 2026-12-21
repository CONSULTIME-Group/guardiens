import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as addDays } from "../_libs/date-fns2.mjs";
import { t as startOfWeek } from "../_libs/date-fns5.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { i as LoadingState, n as ErrorState } from "./ui-Cbqex9Ey.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProfileCompletionCohortsCard-y8Cs5Az7.js
var import_jsx_runtime = require_jsx_runtime();
/** Gardiens seuls d'un côté, propriétaires et double rôle de l'autre. */
function cohortGroupOf(role) {
	if (role === "sitter") return "sitter";
	if (role === "owner" || role === "both") return "owner";
	return null;
}
function median(values) {
	if (values.length === 0) return null;
	const s = [...values].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}
function stats(scores) {
	return {
		mature: scores.length,
		shareAbove: scores.length ? Math.round(scores.filter((v) => v >= 40).length / scores.length * 100) : null,
		median: median(scores)
	};
}
/** Début de la plus ancienne semaine affichée, pour borner la lecture. */
function cohortsSince(now, weeks = 8) {
	return addDays(startOfWeek(now, { weekStartsOn: 1 }), -7 * (weeks - 1));
}
function computeCompletionCohorts(rows, now, weeks = 8) {
	const matureBefore = now.getTime() - 6048e5;
	const first = cohortsSince(now, weeks);
	const out = [];
	for (let i = 0; i < weeks; i++) {
		const start = addDays(first, 7 * i);
		const end = addDays(start, 7);
		const inWeek = rows.filter((r) => {
			const t = new Date(r.created_at).getTime();
			return t >= start.getTime() && t < end.getTime() && cohortGroupOf(r.role) !== null;
		});
		const mature = inWeek.filter((r) => new Date(r.created_at).getTime() <= matureBefore);
		const scores = (g) => mature.filter((r) => cohortGroupOf(r.role) === g).map((r) => Number(r.profile_completion) || 0);
		const owners = inWeek.filter((r) => cohortGroupOf(r.role) === "owner").length;
		out.push({
			weekStart: format(start, "yyyy-MM-dd"),
			label: format(start, "dd/MM"),
			signups: inWeek.length,
			partial: end.getTime() - 1 > matureBefore,
			completeFrom: format(addDays(end, 7), "dd/MM"),
			ownerShare: inWeek.length ? Math.round(owners / inWeek.length * 100) : null,
			sitter: stats(scores("sitter")),
			owner: stats(scores("owner"))
		});
	}
	return out.reverse();
}
/**
* Lot ONB1 (point 4) : remplissage du profil par semaine d'inscription,
* gardiens d'un côté, propriétaires et double rôle de l'autre, sur les
* comptes inscrits depuis au moins 7 jours. Une lecture paginée de profiles.
*/
var cell = (g, w) => {
	if (g.mature > 0) return `${g.shareAbove} % · médiane ${g.median} % (${g.mature})`;
	return w.partial ? `lisible le ${w.completeFrom}` : "0 compte";
};
var ProfileCompletionCohortsCard = () => {
	const q = useQuery({
		queryKey: ["admin", "onb1-completion-cohorts"],
		queryFn: async () => {
			const now = /* @__PURE__ */ new Date();
			const since = cohortsSince(now).toISOString();
			const { rows, truncated } = await fetchAllRows((from, to) => supabase.from("profiles").select("role, profile_completion, created_at, id").gte("created_at", since).or("account_status.is.null,account_status.neq.deleted").order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to));
			return {
				weeks: computeCompletionCohorts(rows, now),
				truncated
			};
		},
		staleTime: 3e5
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"data-testid": "onb1-completion-cohorts",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Profils remplis, par rôle et par semaine d'inscription"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [
			q.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingState, { label: "Lecture des profils…" }),
			q.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: q.error.message,
				onRetry: () => q.refetch()
			}),
			q.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm whitespace-nowrap",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3 font-medium",
								children: "Semaine du"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3 font-medium",
								children: "Inscrits"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3 font-medium",
								children: "Part propriétaires"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								className: "py-2 pr-3 font-medium",
								children: [
									"Gardiens à ",
									40,
									" % ou plus"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								className: "py-2 font-medium",
								children: [
									"Propriétaires à ",
									40,
									" % ou plus"
								]
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: q.data.weeks.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 pr-3",
								children: [w.label, w.partial ? " (provisoire)" : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: w.signups
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: w.ownerShare === null ? "" : `${w.ownerShare} %`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3",
								children: cell(w.sitter, w)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: cell(w.owner, w)
							})
						]
					}, w.weekStart)) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground mt-3",
				children: [
					"Score actuel des comptes inscrits depuis au moins ",
					7,
					" jours (entre parenthèses : leur nombre). Les propriétaires comprennent le double rôle. Comparer un rôle d'une semaine à l'autre : la moyenne de tous les comptes bouge avec la part de propriétaires, dont le barème est plus exigeant.",
					q.data?.truncated ? " Données partielles : plafond de lecture atteint." : ""
				]
			})
		] })]
	});
};
//#endregion
export { ProfileCompletionCohortsCard as t };
