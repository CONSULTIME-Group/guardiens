import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { n as TOP_DOG_BREEDS, t as TOP_CAT_BREEDS } from "./topBreeds-PY18gXwl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminLongTailArticles-BujMO9v0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TOP_CITIES = [
	"Paris",
	"Lyon",
	"Marseille",
	"Toulouse",
	"Bordeaux",
	"Nantes",
	"Lille",
	"Annecy",
	"Grenoble",
	"Strasbourg"
];
var TOP_DOGS = TOP_DOG_BREEDS.slice(0, 10);
var TOP_CATS = TOP_CAT_BREEDS.slice(0, 5);
function buildPairs(cities, species, breeds) {
	return cities.flatMap((c) => breeds.map((b) => ({
		city: c,
		breed: b,
		species
	})));
}
var ALL_PAIRS = [...buildPairs(TOP_CITIES, "dog", TOP_DOGS), ...buildPairs(TOP_CITIES, "cat", TOP_CATS)];
var AdminLongTailArticles = () => {
	const [existingSlugs, setExistingSlugs] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [running, setRunning] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const slugFor = (p) => `garder-${p.breed.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-a-${p.city.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
	const refresh = async () => {
		setLoading(true);
		const slugs = ALL_PAIRS.map(slugFor);
		const { data } = await supabase.from("articles").select("slug").in("slug", slugs);
		const set = new Set((data || []).map((r) => r.slug));
		setExistingSlugs(set);
		const next = /* @__PURE__ */ new Set();
		ALL_PAIRS.forEach((p) => {
			const s = slugFor(p);
			if (!set.has(s)) next.add(s);
		});
		setSelected(next);
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	const toggle = (slug) => {
		setSelected((prev) => {
			const next = new Set(prev);
			next.has(slug) ? next.delete(slug) : next.add(slug);
			return next;
		});
	};
	const run = async () => {
		if (running) return;
		toast.error("Module verrouillé, voir bannière ci-dessus");
	};
	const totalGenerated = existingSlugs.size;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Articles longue traîne",
				description: "Module verrouillé depuis le 11/07, consultable par son adresse."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-muted-foreground text-sm",
				children: [
					totalGenerated,
					" / ",
					ALL_PAIRS.length,
					" combinaisons ville × race déjà créées (brouillon)"
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-dashed",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }), " Génération par lot"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-destructive bg-destructive/10 p-4 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-semibold text-destructive",
								children: "Module verrouillé, décision produit du 11/07/2026"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-destructive/90",
								children: "Le pattern ville × race contredit la stratégie SEO validée (fiches races = scope national, pages villes = hubs de proximité uniquement). La génération de 150 combinaisons avec 7 villes hors hubs (Paris, Marseille, Toulouse, Bordeaux, Nantes, Lille, Strasbourg) créerait des pages à faible E-E-A-T et risque de pénalité Helpful Content Update. Le module reste visible pour audit mais n'exécute plus rien tant que la logique n'est pas re-arbitrée."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Les articles sont créés en brouillon (non publiés). Vérifiez et publiez ensuite depuis Articles."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: run,
									disabled: true,
									className: "disabled:opacity-50 disabled:cursor-not-allowed",
									children: [
										running ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 mr-2" }),
										"Générer ",
										selected.size,
										" brouillon(s)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									onClick: refresh,
									disabled: running,
									children: "Rafraîchir"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/admin/articles",
									className: "text-sm text-primary inline-flex items-center gap-1",
									children: ["Articles ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})
							]
						}),
						progress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								progress.done,
								"/",
								progress.total,
								" · créés ",
								progress.ok,
								" · ignorés ",
								progress.skipped,
								" · échecs ",
								progress.failed
							]
						})
					]
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Chargement…"
			}) : TOP_CITIES.map((city) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: city
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm",
				children: ALL_PAIRS.filter((p) => p.city === city).map((p) => {
					const slug = slugFor(p);
					const exists = existingSlugs.has(slug);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								id: slug,
								checked: selected.has(slug),
								onCheckedChange: () => toggle(slug),
								disabled: running
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: slug,
								className: "flex-1 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: exists ? "text-muted-foreground line-through" : "",
									children: [
										p.species === "dog" ? "Chien" : "Chat",
										" · ",
										p.breed
									]
								})
							}),
							exists && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/articles/${slug}`,
								className: "text-primary inline-flex items-center gap-1 text-xs",
								children: ["Voir ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
							})
						]
					}, slug);
				})
			}) })] }, city))
		]
	});
};
//#endregion
export { AdminLongTailArticles as default };
