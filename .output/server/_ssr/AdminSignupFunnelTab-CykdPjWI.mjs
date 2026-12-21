import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { E as reasonLabel, g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSignupFunnelTab-CykdPjWI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BLOCK_LABELS = {
	min_length: "Longueur insuffisante",
	too_common: "Mot de passe trop commun",
	too_weak: "Mot de passe trop faible",
	terms_unchecked: "CGU non cochées",
	terms_not_accepted: "Conditions à cocher avant l'envoi",
	email_invalid: "Email invalide",
	step_1_terms_unchecked_click_continue: "Continuer sans CGU (étape 1)",
	unknown: "Autre"
};
var SIGNUP_FAILURE_LABELS = {
	weak_password: "Mot de passe refusé (présent dans une liste de mots de passe divulgués)",
	already_registered: "Un compte existe déjà avec cet email",
	rate_limited: "Second envoi dans la minute (le premier avait créé le compte)",
	invalid_email: "Adresse email invalide",
	timeout: "Délai dépassé",
	unknown: "Autre motif"
};
var BASELINE = {
	role_to_submit: .198,
	submit_to_confirmed: .634
};
var TARGET = {
	role_to_submit: .4,
	submit_to_confirmed: .75
};
function pct(n, digits = 1) {
	if (n === null || n === void 0 || Number.isNaN(n)) return "·";
	return `${(n * 100).toFixed(digits)} %`;
}
function targetClass(current, target, higherIsBetter = true) {
	const ratio = higherIsBetter ? current / target : target / current;
	if (ratio >= 1) return "text-success";
	if (ratio >= .75) return "text-warning-foreground";
	return "text-destructive";
}
function csvEscape(v) {
	const s = v === null || v === void 0 ? "" : String(v);
	if (/[",\n]/.test(s)) return `"${s.replace(/"/g, "\"\"")}"`;
	return s;
}
function downloadCsv(m) {
	const lines = [];
	lines.push("# Entonnoir");
	lines.push("etape,volume,conv_prev,conv_top");
	m.funnel.forEach((r) => lines.push([
		csvEscape(r.step),
		r.volume,
		r.conv_prev ?? "",
		r.conv_top ?? ""
	].join(",")));
	lines.push("");
	lines.push("# Blocked reasons");
	lines.push("raison,volume,pct_of_blocked");
	m.blocked_reasons.forEach((r) => lines.push([
		csvEscape(r.reason),
		r.volume,
		r.pct_of_blocked
	].join(",")));
	lines.push("");
	lines.push("# Failed by code");
	lines.push("code,volume,last_seen");
	m.failed_by_code.forEach((r) => lines.push([
		csvEscape(r.code),
		r.volume,
		csvEscape(r.last_seen ?? "")
	].join(",")));
	const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "");
	a.href = url;
	a.download = `signup-funnel-${today}.csv`;
	a.click();
	URL.revokeObjectURL(url);
}
function AdminSignupFunnelTab({ days } = {}) {
	const [ownPeriod, setPeriod] = (0, import_react.useState)(30);
	const period = days ?? ownPeriod;
	const [data, setData] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setLoading(true);
		setError(null);
		supabase.rpc("get_signup_funnel_metrics", { p_period_days: period }).then(({ data, error }) => {
			if (cancelled) return;
			if (error) {
				setError(error.message);
				setData(null);
			} else setData(data);
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [period]);
	const targets = (0, import_react.useMemo)(() => {
		if (!data) return null;
		const roleSel = data.funnel.find((s) => s.step === "signup_role_selected")?.volume ?? 0;
		const submitted = data.funnel.find((s) => s.step === "signup_form_submitted")?.volume ?? 0;
		const confirmed = data.funnel.find((s) => s.step === "signup_email_confirmed")?.volume ?? 0;
		return {
			roleToSubmit: roleSel > 0 ? submitted / roleSel : 0,
			submitToConfirmed: submitted > 0 ? confirmed / submitted : 0
		};
	}, [data]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between space-y-0 pb-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
					"Formulaire d'inscription, ",
					period,
					" derniers jours"
				] }), data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: [
						"Du ",
						new Date(data.period_start).toLocaleDateString("fr-FR"),
						" au",
						" ",
						new Date(data.period_end).toLocaleDateString("fr-FR")
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [days === void 0 && [
						7,
						30,
						90
					].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: period === p ? "default" : "outline",
						onClick: () => setPeriod(p),
						children: [p, "j"]
					}, p)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: !data,
						onClick: () => data && downloadCsv(data),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4 mr-1" }), " CSV"]
					})]
				})]
			}) }),
			targets && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Repères du formulaire (référence : juin 2026)"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Métrique" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Référence"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Aujourd'hui"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Cible"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: "Rôle sélectionné → formulaire soumis" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: pct(BASELINE.role_to_submit)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: cn("text-right", targetClass(targets.roleToSubmit, TARGET.role_to_submit)),
					children: pct(targets.roleToSubmit)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: pct(TARGET.role_to_submit)
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: "Formulaire soumis → email confirmé" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: pct(BASELINE.submit_to_confirmed)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: cn("text-right", targetClass(targets.submitToConfirmed, TARGET.submit_to_confirmed)),
					children: pct(targets.submitToConfirmed)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: pct(TARGET.submit_to_confirmed)
				})
			] })] })] }) })] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "py-4 text-sm text-destructive",
				children: ["Erreur de chargement : ", error]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				"data-testid": "single-funnel-note",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "py-4 text-sm text-muted-foreground",
					children: "L'entonnoir d'inscription chiffré se lit en haut de cet onglet (« Activation interne »). Ici : blocages du formulaire, échecs et sous-étapes."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Raisons de blocage du formulaire"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }) : data?.blocked_reasons.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Raison" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Volume"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "% des blocages"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.blocked_reasons.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: BLOCK_LABELS[r.reason] ?? reasonLabel(r.reason) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: r.volume.toLocaleString("fr-FR")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: pct(r.pct_of_blocked)
				})
			] }, r.reason)) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucun blocage sur la période."
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Échecs d'inscription"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-24 w-full" }) : data?.failed_by_code.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Motif" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Volume"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Dernière occurrence"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.failed_by_code.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: SIGNUP_FAILURE_LABELS[r.code] ?? adminLabel(r.code) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: r.volume.toLocaleString("fr-FR")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: r.last_seen ? new Date(r.last_seen).toLocaleString("fr-FR") : "·"
				})
			] }, r.code)) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucune erreur sur la période."
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Adoption des fonctionnalités"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full" }) : data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Jauge du mot de passe affichée"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold",
						children: data.features.password_meter_seen.toLocaleString("fr-FR")
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Mot de passe généré utilisé"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold",
						children: data.features.password_generated_used.toLocaleString("fr-FR")
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Taux d'usage du générateur"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-semibold",
						children: pct(data.features.generated_used_rate)
					})] })
				]
			}) : null })] }),
			loading && !data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
			})
		]
	});
}
//#endregion
export { SIGNUP_FAILURE_LABELS, AdminSignupFunnelTab as default };
