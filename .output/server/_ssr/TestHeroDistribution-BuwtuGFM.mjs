import { i as __toESM } from "../_runtime.mjs";
import { t as performance_default } from "../_libs/unenv.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as getCategoryByBankIndex, c as getSitterHeroImage, r as HERO_BANK } from "./heroBank-Cw4tEII8.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as useHeroWeights } from "./useHeroWeights-Vv-Xc-OK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TestHeroDistribution-BuwtuGFM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* /test/hero-distribution
* ----------------------------------------------------------------------------
* Debug interne : simule N sitterId aléatoires (UUID v4) et mesure la
* distribution réelle des héros assignés par `getSitterHeroImage`.
*
* Affiche :
*   - répartition par CATÉGORIE thématique (animaux/maison/entraide/village)
*     vs. cibles théoriques (40/20/20/20)
*   - histogramme des 100 images de la banque pour repérer les images
*     sur/sous-représentées
*   - bouton de re-tirage avec taille d'échantillon configurable
*/
var CATEGORY_LABELS = {
	animals: "Animaux & plantes",
	home: "Maison",
	mutual_aid: "Entraide",
	village: "Village & partage"
};
var CATEGORY_COLORS = {
	animals: {
		bg: "bg-emerald-100",
		text: "text-emerald-900",
		bar: "bg-emerald-500"
	},
	home: {
		bg: "bg-amber-100",
		text: "text-amber-900",
		bar: "bg-amber-500"
	},
	mutual_aid: {
		bg: "bg-rose-100",
		text: "text-rose-900",
		bar: "bg-rose-500"
	},
	village: {
		bg: "bg-sky-100",
		text: "text-sky-900",
		bar: "bg-sky-500"
	}
};
/**
* Calcule les cibles théoriques (en %) à partir des poids actifs (lus depuis
* la table `hero_weights`). Les poids ne somment pas forcément à 100, donc on
* normalise.
*/
function computeTargets(w) {
	const total = w.animals + w.home + w.mutual_aid + w.village || 1;
	return {
		animals: w.animals / total * 100,
		home: w.home / total * 100,
		mutual_aid: w.mutual_aid / total * 100,
		village: w.village / total * 100
	};
}
var SAMPLE_SIZES = [
	1e3,
	1e4,
	5e4,
	1e5
];
function genUUID() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = Math.random() * 16 | 0;
		return (c === "x" ? r : r & 3 | 8).toString(16);
	});
}
function runSimulation(sampleSize, weights) {
	const t0 = performance_default.now();
	const byCategory = {
		animals: 0,
		home: 0,
		mutual_aid: 0,
		village: 0
	};
	const byImage = new Array(HERO_BANK.length).fill(0);
	const urlToIdx = /* @__PURE__ */ new Map();
	HERO_BANK.forEach((url, idx) => urlToIdx.set(url, idx));
	for (let i = 0; i < sampleSize; i++) {
		const url = getSitterHeroImage(genUUID(), weights);
		const idx = urlToIdx.get(url);
		if (idx === void 0) continue;
		byImage[idx]++;
		byCategory[getCategoryByBankIndex(idx)]++;
	}
	return {
		sampleSize,
		byCategory,
		byImage,
		durationMs: performance_default.now() - t0
	};
}
function TestHeroDistribution() {
	const [sampleSize, setSampleSize] = (0, import_react.useState)(1e4);
	const [seed, setSeed] = (0, import_react.useState)(0);
	const heroWeights = useHeroWeights();
	const targets = (0, import_react.useMemo)(() => computeTargets(heroWeights), [heroWeights]);
	const result = (0, import_react.useMemo)(() => runSimulation(sampleSize, heroWeights), [
		sampleSize,
		seed,
		heroWeights
	]);
	const total = result.sampleSize;
	const imgStats = (0, import_react.useMemo)(() => {
		const counts = result.byImage;
		const expected = total / counts.length;
		let min = Infinity, max = -Infinity, minIdx = 0, maxIdx = 0, neverPicked = 0;
		counts.forEach((n, i) => {
			if (n < min) {
				min = n;
				minIdx = i;
			}
			if (n > max) {
				max = n;
				maxIdx = i;
			}
			if (n === 0) neverPicked++;
		});
		return {
			min,
			max,
			minIdx,
			maxIdx,
			expected,
			neverPicked
		};
	}, [result, total]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Debug, Distribution des hero" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex,nofollow"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-5xl mx-auto px-4 py-8 space-y-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-heading font-bold",
							children: "Distribution des hero, debug"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Simule ",
								total.toLocaleString("fr-FR"),
								" sitterId aléatoires et mesure la répartition réelle vs. les cibles actives (",
								targets.animals.toFixed(0),
								" /",
								" ",
								targets.home.toFixed(0),
								" / ",
								targets.mutual_aid.toFixed(0),
								" /",
								" ",
								targets.village.toFixed(0),
								"). Calcul effectué en ",
								result.durationMs.toFixed(0),
								" ms.",
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/admin/hero-weights",
									className: "underline hover:text-foreground",
									children: "Modifier les poids"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 flex-wrap pt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Échantillon :"
								}),
								SAMPLE_SIZES.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSampleSize(n),
									className: `text-xs px-3 py-1 rounded border transition-colors ${sampleSize === n ? "bg-foreground text-background border-foreground" : "bg-card border-border hover:border-foreground/40"}`,
									children: n.toLocaleString("fr-FR")
								}, n)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSeed((s) => s + 1),
									className: "text-xs px-3 py-1 rounded border border-border bg-card hover:border-foreground/40 ml-2",
									children: "↻ Relancer"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-heading font-semibold",
						children: "Répartition par catégorie"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: Object.keys(result.byCategory).map((cat) => {
							const count = result.byCategory[cat];
							const pct = count / total * 100;
							const target = targets[cat];
							const delta = pct - target;
							const colors = CATEGORY_COLORS[cat];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-border rounded-lg p-3 bg-card",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between gap-3 mb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`,
											children: CATEGORY_LABELS[cat]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground font-mono",
											children: [count.toLocaleString("fr-FR"), " tirages"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right whitespace-nowrap",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-lg font-bold tabular-nums",
											children: [pct.toFixed(2), "%"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `text-[11px] font-mono ${Math.abs(delta) < 1 ? "text-emerald-600" : Math.abs(delta) < 2 ? "text-amber-600" : "text-rose-600"}`,
											children: [
												"cible ",
												target,
												"% · écart ",
												delta >= 0 ? "+" : "",
												delta.toFixed(2),
												" pt"
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative h-3 bg-muted rounded-full overflow-hidden",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `absolute inset-y-0 left-0 ${colors.bar} transition-all`,
										style: { width: `${pct}%` }
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute inset-y-0 w-0.5 bg-foreground/60",
										style: { left: `${target}%` },
										title: `Cible : ${target}%`
									})]
								})]
							}, cat);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-heading font-semibold",
							children: "Distribution par image (1 → 100)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Attendu / image",
									value: imgStats.expected.toFixed(0),
									hint: "(si tirage uniforme)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Image la + tirée",
									value: imgStats.max.toString(),
									hint: `#${String(imgStats.maxIdx + 1).padStart(3, "0")}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Image la − tirée",
									value: imgStats.min.toString(),
									hint: `#${String(imgStats.minIdx + 1).padStart(3, "0")}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
									label: "Jamais tirées",
									value: imgStats.neverPicked.toString(),
									hint: imgStats.neverPicked === 0 ? "✓ couverture totale" : "⚠"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Histogram, { counts: result.byImage })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "text-xs text-muted-foreground border-t border-border pt-4 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Note :" }), " chaque relance utilise de nouveaux UUID, la distribution converge vers les cibles à mesure que l'échantillon grandit. Sur 10 000 tirages, un écart de ±0,5 pt est normal ; sur 100 000, on doit descendre sous ±0,2 pt."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"La sélection est ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "déterministe par sitterId" }),
						" : un même UUID donne toujours la même image. La variabilité observée provient uniquement du tirage aléatoire des UUID de test."
					] })]
				})
			]
		})]
	});
}
function Stat({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border border-border rounded-md p-2 bg-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[10px] uppercase tracking-wide text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-lg font-bold tabular-nums leading-tight",
				children: value
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-[10px] text-muted-foreground",
				children: hint
			})
		]
	});
}
/**
* Histogramme léger (CSS pur, pas de lib chart) : 100 barres verticales,
* hauteur normalisée sur le max. Couleur = catégorie de l'image.
*/
function Histogram({ counts }) {
	const max = Math.max(...counts, 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-end gap-px h-32 bg-muted/40 rounded-md p-2 border border-border overflow-hidden",
		role: "img",
		"aria-label": "Histogramme de tirage par image",
		children: counts.map((c, idx) => {
			const cat = getCategoryByBankIndex(idx);
			const h = c / max * 100;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `flex-1 min-w-0 ${CATEGORY_COLORS[cat].bar} rounded-t-sm transition-all`,
				style: { height: `${Math.max(h, 2)}%` },
				title: `#${String(idx + 1).padStart(3, "0")} (${CATEGORY_LABELS[cat]}), ${c} tirages`
			}, idx);
		})
	});
}
//#endregion
export { TestHeroDistribution as default };
