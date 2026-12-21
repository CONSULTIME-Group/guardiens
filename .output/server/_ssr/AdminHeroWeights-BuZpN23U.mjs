import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { a as getCategoryByBankIndex, c as getSitterHeroImage, d as validateHeroBank, r as HERO_BANK, t as DEFAULT_HERO_WEIGHTS } from "./heroBank-Cw4tEII8.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as useAdmin } from "./useAdmin-Ce4K94I0.mjs";
import { t as useHeroWeights } from "./useHeroWeights-Vv-Xc-OK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminHeroWeights-BuZpN23U.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* /admin/hero-weights
* ----------------------------------------------------------------------------
* Interface admin pour ajuster en direct les poids cibles de répartition des
* hero (animaux/plantes, maison, entraide, village & partage).
*
* - Lecture/écriture sur la table `hero_weights` (singleton, RLS admin).
* - Aperçu en temps réel : la simulation tourne avec les poids EN COURS DE
*   MODIFICATION (avant sauvegarde) pour valider l'effet visuellement.
* - Sauvegarde déclenche un broadcast realtime → tous les visiteurs voient
*   les nouveaux hero immédiatement.
*
* Garde-fou : page entièrement bloquée si l'utilisateur n'est pas admin.
*/
var CATEGORY_LABELS = {
	animals: "Animaux & plantes",
	home: "Maison",
	mutual_aid: "Entraide",
	village: "Village & partage"
};
var CATEGORY_HINTS = {
	animals: "70 images : chiens, chats, NAC, jardins, plantes",
	home: "10 images : intérieurs, cuisine, véranda, fauteuil",
	mutual_aid: "10 images : panier déposé, plante passée, clés transmises",
	village: "10 images : place, marché, tablée, jardin partagé"
};
var CATEGORY_COLORS = {
	animals: "bg-success",
	home: "bg-warning",
	mutual_aid: "bg-destructive",
	village: "bg-info"
};
var PRESETS = [
	{
		name: "Équilibré (défaut)",
		w: {
			animals: 40,
			home: 20,
			mutual_aid: 20,
			village: 20
		}
	},
	{
		name: "100% équilibré",
		w: {
			animals: 25,
			home: 25,
			mutual_aid: 25,
			village: 25
		}
	},
	{
		name: "Centré animaux",
		w: {
			animals: 70,
			home: 10,
			mutual_aid: 10,
			village: 10
		}
	},
	{
		name: "Centré entraide",
		w: {
			animals: 30,
			home: 20,
			mutual_aid: 35,
			village: 15
		}
	},
	{
		name: "Centré village",
		w: {
			animals: 25,
			home: 20,
			mutual_aid: 20,
			village: 35
		}
	}
];
var SIM_SAMPLE = 5e3;
function genUUID() {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = Math.random() * 16 | 0;
		return (c === "x" ? r : r & 3 | 8).toString(16);
	});
}
function simulateDistribution(w) {
	const counts = {
		animals: 0,
		home: 0,
		mutual_aid: 0,
		village: 0
	};
	const urlToIdx = /* @__PURE__ */ new Map();
	HERO_BANK.forEach((url, idx) => urlToIdx.set(url, idx));
	for (let i = 0; i < SIM_SAMPLE; i++) {
		const url = getSitterHeroImage(genUUID(), w);
		const idx = urlToIdx.get(url);
		if (idx === void 0) continue;
		counts[getCategoryByBankIndex(idx)]++;
	}
	return counts;
}
function AdminHeroWeights() {
	const { user, loading: authLoading } = useAuth();
	const { isAdmin, loading: adminLoading } = useAdmin();
	const navigate = useNavigate$1();
	const liveWeights = useHeroWeights({ live: true });
	const [draft, setDraft] = (0, import_react.useState)(liveWeights);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setDraft(liveWeights);
	}, [liveWeights]);
	const total = draft.animals + draft.home + draft.mutual_aid + draft.village;
	const isDirty = draft.animals !== liveWeights.animals || draft.home !== liveWeights.home || draft.mutual_aid !== liveWeights.mutual_aid || draft.village !== liveWeights.village;
	const validation = (0, import_react.useMemo)(() => validateHeroBank(draft), [draft]);
	const hasErrors = validation.issues.some((i) => i.severity === "error");
	const warnings = validation.issues.filter((i) => i.severity === "warning");
	const errors = validation.issues.filter((i) => i.severity === "error");
	const canSave = isDirty && total > 0 && !saving && !hasErrors;
	const simulation = (0, import_react.useMemo)(() => simulateDistribution(draft), [draft]);
	if (authLoading || adminLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center text-sm text-muted-foreground",
		children: "Vérification des accès…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Cette page est réservée aux administrateurs."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => navigate("/login?redirect=/admin/hero-weights"),
				className: "px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm",
				children: "Se connecter"
			})]
		})
	});
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen flex items-center justify-center p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Accès refusé : rôle administrateur requis."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "text-sm underline",
				children: "Retour à l'accueil"
			})]
		})
	});
	async function handleSave() {
		if (hasErrors) {
			toast.error("Configuration invalide : corrigez les erreurs avant d'enregistrer.");
			return;
		}
		setSaving(true);
		const { error } = await supabase.from("hero_weights").update({
			weight_animals: draft.animals,
			weight_home: draft.home,
			weight_mutual_aid: draft.mutual_aid,
			weight_village: draft.village,
			updated_by: user.id
		}).eq("id", 1);
		setSaving(false);
		if (error) toast.error(`Échec : ${error.message}`);
		else toast.success("Poids enregistrés. Effet immédiat sur tous les profils.");
	}
	function applyPreset(w) {
		setDraft(w);
	}
	function setOne(cat, value) {
		setDraft((d) => ({
			...d,
			[cat]: Math.max(0, Math.min(100, value))
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
					title: "Poids des hero",
					description: "Répartition cible entre les quatre catégories thématiques de la page d'accueil."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Ajustez la répartition cible entre les quatre catégories thématiques. Les modifications prennent effet ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "immédiatement" }),
						" pour tous les visiteurs (les profils existants verront leur hero redistribué)."
					]
				})]
			}),
			(errors.length > 0 || warnings.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `rounded-lg border p-4 space-y-2 ${errors.length > 0 ? "border-destructive/40 bg-destructive/5" : "border-warning/40 bg-warning/5"}`,
				role: errors.length > 0 ? "alert" : "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-sm font-semibold ${errors.length > 0 ? "text-destructive" : "text-warning dark:text-warning"}`,
							children: errors.length > 0 ? `${errors.length} erreur${errors.length > 1 ? "s" : ""} bloquante${errors.length > 1 ? "s" : ""}` : `${warnings.length} avertissement${warnings.length > 1 ? "s" : ""}`
						}), errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "· sauvegarde désactivée tant que ces erreurs ne sont pas corrigées"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "text-xs space-y-1 list-disc pl-5",
						children: [errors.map((issue, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-destructive",
							children: issue.message
						}, `err-${i}`)), warnings.map((issue, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-warning dark:text-warning",
							children: issue.message
						}, `warn-${i}`))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-muted-foreground pt-1 border-t border-border/40",
						children: [
							"Banque physique : ",
							validation.totalImages,
							" images ·",
							" ",
							Object.keys(validation.perCategory).map((c) => `${CATEGORY_LABELS[c]} ${validation.perCategory[c]}`).join(" · ")
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-heading font-semibold",
						children: "Poids cibles"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground tabular-nums",
						children: [
							"Somme : ",
							total,
							" ",
							total === 100 ? "" : "(normalisée automatiquement)"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: Object.keys(draft).map((cat) => {
						const value = draft[cat];
						const pctNormalized = total > 0 ? value / total * 100 : 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border border-border rounded-lg p-4 bg-card space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-medium text-sm",
										children: CATEGORY_LABELS[cat]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-muted-foreground",
										children: CATEGORY_HINTS[cat]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 0,
											max: 100,
											value,
											onChange: (e) => setOne(cat, Number(e.target.value) || 0),
											className: "w-16 text-right text-sm tabular-nums border border-border rounded px-2 py-1 bg-background"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground tabular-nums w-14 text-right",
											children: [
												"≈ ",
												pctNormalized.toFixed(1),
												"%"
											]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 100,
									step: 1,
									value,
									onChange: (e) => setOne(cat, Number(e.target.value)),
									className: "w-full accent-primary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 bg-muted rounded-full overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `h-full ${CATEGORY_COLORS[cat]} transition-all`,
										style: { width: `${pctNormalized}%` }
									})
								})
							]
						}, cat);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-heading font-semibold",
					children: "Presets rapides"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => applyPreset(p.w),
						className: "text-xs px-3 py-1.5 rounded border border-border bg-card hover:border-foreground/40",
						children: p.name
					}, p.name))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-heading font-semibold",
						children: [
							"Aperçu, distribution simulée sur ",
							SIM_SAMPLE.toLocaleString("fr-FR"),
							" ",
							"profils"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: Object.keys(simulation).map((cat) => {
							const realPct = simulation[cat] / SIM_SAMPLE * 100;
							const targetPct = total > 0 ? draft[cat] / total * 100 : 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "w-32 shrink-0",
										children: CATEGORY_LABELS[cat]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex-1 h-3 bg-muted rounded-full overflow-hidden",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `absolute inset-y-0 left-0 ${CATEGORY_COLORS[cat]}`,
											style: { width: `${realPct}%` }
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-y-0 w-0.5 bg-foreground/60",
											style: { left: `${targetPct}%` },
											title: "Cible"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "w-24 text-right font-mono tabular-nums",
										children: [
											realPct.toFixed(1),
											"% / ",
											targetPct.toFixed(1),
											"%"
										]
									})
								]
							}, cat);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-muted-foreground",
						children: [
							"Trait vertical = cible normalisée. Échantillon de ",
							SIM_SAMPLE,
							" UUIDs aléatoires ; écart attendu ±0,7 pt à cette taille."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmOpen,
				onOpenChange: setConfirmOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Enregistrer les nouveaux poids" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Ces nouveaux poids redistribuent le hero des profils existants pour tous les visiteurs. Confirmer ?" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => {
						setConfirmOpen(false);
						handleSave();
					},
					children: "Confirmer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex items-center gap-3 pt-4 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setConfirmOpen(true),
						disabled: !canSave,
						className: "px-5 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50",
						children: saving ? "Enregistrement…" : "Enregistrer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setDraft(liveWeights),
						disabled: !isDirty,
						className: "px-4 py-2 rounded-md border border-border text-sm disabled:opacity-50",
						children: "Annuler les changements"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setDraft(DEFAULT_HERO_WEIGHTS),
						className: "px-4 py-2 rounded-md border border-border text-sm ml-auto",
						children: "Réinitialiser aux défauts (40/20/20/20)"
					})
				]
			})
		]
	}) });
}
//#endregion
export { AdminHeroWeights as default };
