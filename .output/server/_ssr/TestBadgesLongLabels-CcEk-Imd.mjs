import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Maximize2 } from "../_libs/lucide-react108.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as BADGE_DEFINITIONS } from "./badge-definitions-qqf3Jq7o.mjs";
import { t as BadgeSceauLarge } from "./BadgeSceauLarge-DJ56bm2w.mjs";
import { t as BadgeSceau } from "./BadgeSceau-Clg7Droz.mjs";
import { t as html2canvas } from "../_libs/html2canvas.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TestBadgesLongLabels-CcEk-Imd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var WIDTH_PRESETS = [
	{
		value: 320,
		label: "320 px"
	},
	{
		value: 480,
		label: "480 px"
	},
	{
		value: 640,
		label: "640 px"
	}
];
/**
* Page de test interne, vérifie que les sceaux de badges et leurs libellés
* (courts, longs, très longs) s'affichent correctement sur mobile, tablette
* et desktop, et que la modale ouverte au clic ne masque jamais le titre.
*
* Accessible uniquement via /test/badges-long-labels (noindex).
*/
var TEST_CASES = [
	{
		id: "animaux_heureux",
		count: 1,
		note: "Libellé court (référence)"
	},
	{
		id: "maison_nickel",
		overrideLabel: "Maison rendue absolument irréprochable et parfaitement rangée",
		overrideTooltip: "Le logement a été restitué dans un état de propreté et de rangement véritablement exemplaire, au-delà de toute attente raisonnable.",
		count: 3,
		note: "Libellé long (≈ 60 caractères)"
	},
	{
		id: "voisins_adorent",
		overrideLabel: "Reconnaissance unanime du voisinage pour son sens du contact humain et son extraordinaire bienveillance quotidienne",
		overrideTooltip: "Les voisins ont spontanément témoigné, à plusieurs reprises et de leur propre initiative, du caractère chaleureux, attentionné et particulièrement bienveillant de la personne tout au long de la garde.",
		count: 6,
		note: "Libellé très long (≈ 110 caractères, niveau or)"
	},
	{
		id: "fondateur",
		overrideLabel: "Antidisestablishmentarianismexceptionnellementincassable",
		overrideTooltip: "Mot unique sans espace pour tester le comportement du break-words / hyphens-auto sur les chaînes ininterrompues.",
		count: 1,
		note: "Mot unique sans espace (test break-words)"
	},
	{
		id: "coup_de_main_or",
		overrideLabel: "Coup de main exceptionnel rendu avec une diligence remarquable",
		count: 2,
		obtainedAt: (/* @__PURE__ */ new Date(Date.now() - 2592e6)).toISOString(),
		note: "Libellé long + date d'obtention"
	},
	{
		id: "id_verifiee",
		overrideLabel: "Identité vérifiée par notre équipe interne après contrôle complet du document officiel",
		count: 1,
		note: "Badge permanent (jamais expiré)"
	}
];
var VIEWPORTS = [
	{
		label: "mobile",
		width: 375,
		vp: "mobile"
	},
	{
		label: "tablette",
		width: 768,
		vp: "tablet"
	},
	{
		label: "desktop",
		width: 1920,
		vp: "desktop"
	}
];
function TestBadgesLongLabels() {
	const [originalDefs] = (0, import_react.useState)(() => {
		const snapshot = {};
		TEST_CASES.forEach((tc) => {
			const def = BADGE_DEFINITIONS[tc.id];
			if (!def) return;
			snapshot[tc.id] = {
				label: def.label,
				tooltip: def.tooltip
			};
			if (tc.overrideLabel) def.label = tc.overrideLabel;
			if (tc.overrideTooltip) def.tooltip = tc.overrideTooltip;
		});
		return snapshot;
	});
	const [isCapturing, setIsCapturing] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)("");
	const [captures, setCaptures] = (0, import_react.useState)([]);
	const [stageWidth, setStageWidth] = (0, import_react.useState)(null);
	const [stageBadgeId, setStageBadgeId] = (0, import_react.useState)(null);
	const [manualWidth, setManualWidth] = (0, import_react.useState)(null);
	const [strictMode, setStrictMode] = (0, import_react.useState)(true);
	const [activeVp, setActiveVp] = (0, import_react.useState)(null);
	const [manualVp, setManualVp] = (0, import_react.useState)(null);
	const [filterKind, setFilterKind] = (0, import_react.useState)("all");
	const [filterVp, setFilterVp] = (0, import_react.useState)("all");
	const [filterBadge, setFilterBadge] = (0, import_react.useState)("all");
	const [sortBy, setSortBy] = (0, import_react.useState)("order");
	const effectiveWidth = stageWidth ?? manualWidth ?? null;
	const effectiveVp = activeVp ?? (strictMode ? manualVp : null);
	const stageRef = (0, import_react.useRef)(null);
	(0, import_react.useState)(() => {
		return () => {
			Object.entries(originalDefs).forEach(([id, snap]) => {
				const def = BADGE_DEFINITIONS[id];
				if (def) {
					def.label = snap.label;
					def.tooltip = snap.tooltip;
				}
			});
		};
	});
	const wait = (ms) => new Promise((r) => setTimeout(r, ms));
	const nextPaint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
	/**
	* Attend que la modale du badge attendu soit montée, ouverte (data-state=open),
	* et que son contenu corresponde au libellé du badge ciblé. Évite ainsi
	* de capturer un état d'animation ou la mauvaise modale.
	*/
	const waitForStagedDialog = async (badgeId, expectedLabel, timeoutMs = 1500) => {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			const dialog = document.querySelector(`[data-staged-badge="${badgeId}"][data-state="open"]`);
			if (dialog) {
				if ((dialog.querySelector("h3")?.textContent?.trim() ?? "") === expectedLabel.trim()) {
					await nextPaint();
					return dialog;
				}
			}
			await wait(40);
		}
		return null;
	};
	const captureNode = async (node, width) => {
		return (await html2canvas(node, {
			backgroundColor: "#ffffff",
			scale: 1,
			width,
			windowWidth: width,
			useCORS: true,
			logging: false
		})).toDataURL("image/png");
	};
	const handleGenerate = async () => {
		setIsCapturing(true);
		setCaptures([]);
		const results = [];
		try {
			for (const vp of VIEWPORTS) {
				setProgress(`Grille ${vp.label} (${vp.width}px)${strictMode ? " • strict" : ""}…`);
				setStageWidth(vp.width);
				if (strictMode) setActiveVp(vp.vp);
				setStageBadgeId(null);
				await wait(150);
				await nextPaint();
				if (stageRef.current) {
					const dataUrl = await captureNode(stageRef.current, vp.width);
					results.push({
						name: `grille-${vp.label}-${vp.width}px${strictMode ? "-strict" : ""}.png`,
						dataUrl,
						kind: "grille",
						vp: vp.vp,
						vpLabel: vp.label,
						width: vp.width,
						badgeId: null,
						index: results.length
					});
				}
				for (const tc of TEST_CASES) {
					setProgress(`Modale « ${tc.id} », ${vp.label}${strictMode ? " • strict" : ""}…`);
					setStageBadgeId(null);
					await wait(120);
					await nextPaint();
					setStageBadgeId(tc.id);
					const expectedDef = BADGE_DEFINITIONS[tc.id];
					const expectedLabel = tc.overrideLabel ?? expectedDef?.label ?? "";
					const dialog = await waitForStagedDialog(tc.id, expectedLabel);
					if (!dialog) {
						console.warn(`[TestBadgesLongLabels] modale "${tc.id}" introuvable ou contenu non synchronisé`);
						continue;
					}
					const dataUrl = await captureNode(dialog, Math.min(vp.width, 480));
					results.push({
						name: `modale-${tc.id}-${vp.label}-${vp.width}px${strictMode ? "-strict" : ""}.png`,
						dataUrl,
						kind: "modale",
						vp: vp.vp,
						vpLabel: vp.label,
						width: vp.width,
						badgeId: tc.id,
						index: results.length
					});
				}
			}
			setCaptures(results);
			toast.success(`${results.length} captures générées`);
		} catch (err) {
			console.error("[TestBadgesLongLabels] capture error", err);
			toast.error("Erreur pendant la capture, voir la console");
		} finally {
			setStageWidth(null);
			setActiveVp(null);
			setStageBadgeId(null);
			setProgress("");
			setIsCapturing(false);
		}
	};
	const downloadAll = () => {
		captures.forEach((c, i) => {
			setTimeout(() => {
				const a = document.createElement("a");
				a.href = c.dataUrl;
				a.download = c.name;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
			}, i * 120);
		});
	};
	const stagedCase = stageBadgeId ? TEST_CASES.find((t) => t.id === stageBadgeId) : null;
	const stagedDef = stagedCase ? BADGE_DEFINITIONS[stagedCase.id] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background px-4 py-10 md:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Test, Badges libellés longs" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-5xl mx-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl md:text-3xl font-heading font-bold text-foreground mb-2",
						children: "Test, badges à libellés longs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mb-6 max-w-2xl",
						children: "Page interne de QA. Cliquez sur chaque sceau pour ouvrir la modale, ou utilisez le bouton ci-dessous pour générer automatiquement toutes les captures aux trois breakpoints de référence."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sticky top-0 z-10 -mx-4 md:mx-0 mb-4 bg-background/95 backdrop-blur border-y border-border md:border md:rounded-lg px-4 py-3 flex flex-wrap items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: handleGenerate,
								disabled: isCapturing,
								size: "sm",
								children: isCapturing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }), "Capture en cours…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-4 h-4 mr-2" }), "Générer captures (mobile / tablette / desktop)"] })
							}),
							captures.length > 0 && !isCapturing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: downloadAll,
								size: "sm",
								variant: "outline",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4 mr-2" }),
									"Télécharger les ",
									captures.length,
									" images"
								]
							}),
							progress && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: progress
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex flex-wrap items-center gap-2 px-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3.5 h-3.5" }), "Largeur du conteneur :"]
							}),
							WIDTH_PRESETS.map((p) => {
								const active = manualWidth === p.value;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: active ? "default" : "outline",
									onClick: () => setManualWidth(active ? null : p.value),
									disabled: isCapturing,
									className: "h-7 px-2.5 text-xs",
									"aria-pressed": active,
									children: p.label
								}, p.value);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: manualWidth === null ? "default" : "outline",
								onClick: () => setManualWidth(null),
								disabled: isCapturing,
								className: "h-7 px-2.5 text-xs",
								"aria-pressed": manualWidth === null,
								children: "Auto (100 %)"
							}),
							effectiveWidth && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] text-muted-foreground ml-2",
								children: [
									"Actif : ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [effectiveWidth, " px"] }),
									stageWidth && " (capture)"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-8 flex flex-wrap items-center gap-2 px-1 pt-2 border-t border-border/50",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "inline-flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: strictMode,
									onChange: (e) => setStrictMode(e.target.checked),
									disabled: isCapturing,
									className: "h-3.5 w-3.5 rounded border-border accent-primary"
								}), "Viewport strict"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-muted-foreground mr-2",
								children: "(force aussi le layout responsive, pas seulement la largeur)"
							}),
							strictMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								[
									"mobile",
									"tablet",
									"desktop"
								].map((v) => {
									const active = manualVp === v;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: active ? "default" : "outline",
										onClick: () => setManualVp(active ? null : v),
										disabled: isCapturing,
										className: "h-7 px-2.5 text-xs",
										"aria-pressed": active,
										children: v === "mobile" ? "Mobile" : v === "tablet" ? "Tablette" : "Desktop"
									}, v);
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: manualVp === null ? "default" : "outline",
									onClick: () => setManualVp(null),
									disabled: isCapturing,
									className: "h-7 px-2.5 text-xs",
									"aria-pressed": manualVp === null,
									children: "Auto (fenêtre)"
								}),
								effectiveVp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] text-muted-foreground ml-1",
									children: [
										"VP actif : ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: effectiveVp }),
										activeVp && " (capture)"
									]
								})
							] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
          /* Quand data-vp est présent, on neutralise les classes Tailwind sm:/md: utilisées dans la grille
             et on applique la version souhaitée explicitement. Scoping strict via [data-vp]. */
          [data-stage-vp] .test-badge-grid {
            display: grid;
            gap: 1rem;
          }
          [data-stage-vp="mobile"] .test-badge-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 1rem;
          }
          [data-stage-vp="tablet"] .test-badge-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 1rem;
          }
          [data-stage-vp="desktop"] .test-badge-grid {
            grid-template-columns: repeat(6, minmax(0, 1fr));
            gap: 1.5rem;
          }
        ` }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-heading font-semibold text-foreground mb-4 border-b border-border pb-2",
							children: "1. Grille de sceaux (capturée par le bouton)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto overflow-hidden border border-dashed border-border rounded-lg transition-all",
							style: {
								width: effectiveWidth ?? "100%",
								maxWidth: effectiveWidth ?? "100%"
							},
							"data-stage-vp": effectiveVp ?? void 0,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								ref: stageRef,
								className: "bg-background p-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: effectiveVp ? "test-badge-grid" : "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6",
									children: TEST_CASES.map((tc, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center text-center gap-2 p-3 rounded-lg border border-border bg-card",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceau, {
											id: tc.id,
											count: tc.count,
											showLabel: true,
											obtainedAt: tc.obtainedAt
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[10px] text-muted-foreground leading-tight",
											children: tc.note
										})]
									}, `grid-${tc.id}-${i}`))
								})
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mb-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-heading font-semibold text-foreground mb-4 border-b border-border pb-2",
							children: "2. Sceaux larges (96 px), référence visuelle"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6",
							children: TEST_CASES.map((tc, i) => {
								const def = BADGE_DEFINITIONS[tc.id];
								if (!def) return null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center text-center gap-2 p-4 rounded-lg border border-border bg-card",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceauLarge, {
											id: tc.id,
											size: 96
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-foreground leading-snug break-words hyphens-auto w-full",
											children: def.label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-muted-foreground leading-snug break-words",
											children: def.tooltip
										})
									]
								}, `large-${tc.id}-${i}`);
							})
						})]
					}),
					captures.length > 0 && (() => {
						const badgeIdsInCaptures = Array.from(new Set(captures.filter((c) => c.badgeId).map((c) => c.badgeId)));
						let filtered = captures.filter((c) => {
							if (filterKind !== "all" && c.kind !== filterKind) return false;
							if (filterVp !== "all" && c.vp !== filterVp) return false;
							if (filterBadge !== "all") {
								if (filterBadge === "__none__") {
									if (c.badgeId !== null) return false;
								} else if (c.badgeId !== filterBadge) return false;
							}
							return true;
						});
						filtered = [...filtered].sort((a, b) => {
							switch (sortBy) {
								case "name": return a.name.localeCompare(b.name);
								case "width-asc": return a.width - b.width || a.index - b.index;
								case "width-desc": return b.width - a.width || a.index - b.index;
								default: return a.index - b.index;
							}
						});
						const resetFilters = () => {
							setFilterKind("all");
							setFilterVp("all");
							setFilterBadge("all");
							setSortBy("order");
						};
						const hasActiveFilter = filterKind !== "all" || filterVp !== "all" || filterBadge !== "all" || sortBy !== "order";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mb-12",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "text-lg font-heading font-semibold text-foreground mb-4 border-b border-border pb-2",
									children: [
										"3. Captures générées (",
										filtered.length,
										filtered.length !== captures.length && ` / ${captures.length}`,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-4 flex flex-wrap items-end gap-3 p-3 rounded-lg border border-border bg-card/50",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
												children: "Type"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-1",
												children: [
													"all",
													"grille",
													"modale"
												].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: filterKind === k ? "default" : "outline",
													onClick: () => setFilterKind(k),
													className: "h-7 px-2.5 text-xs capitalize",
													"aria-pressed": filterKind === k,
													children: k === "all" ? "Tout" : k
												}, k))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
												children: "Viewport"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-1",
												children: [
													{
														v: "all",
														l: "Tout"
													},
													{
														v: "mobile",
														l: "Mobile"
													},
													{
														v: "tablet",
														l: "Tablette"
													},
													{
														v: "desktop",
														l: "Desktop"
													}
												].map(({ v, l }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: filterVp === v ? "default" : "outline",
													onClick: () => setFilterVp(v),
													className: "h-7 px-2.5 text-xs",
													"aria-pressed": filterVp === v,
													children: l
												}, v))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1 min-w-[140px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "filter-badge",
												className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
												children: "Badge"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												id: "filter-badge",
												value: filterBadge,
												onChange: (e) => setFilterBadge(e.target.value),
												className: "h-7 rounded-md border border-input bg-background px-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "all",
														children: "Tous"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "__none__",
														children: ", Sans badge (grilles)"
													}),
													badgeIdsInCaptures.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: id,
														children: BADGE_DEFINITIONS[id]?.label?.slice(0, 40) ?? id
													}, id))
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1 min-w-[160px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "sort-by",
												className: "text-[10px] font-semibold text-muted-foreground uppercase tracking-wide",
												children: "Tri"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												id: "sort-by",
												value: sortBy,
												onChange: (e) => setSortBy(e.target.value),
												className: "h-7 rounded-md border border-input bg-background px-2 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "order",
														children: "Ordre de génération"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "name",
														children: "Nom (A → Z)"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "width-asc",
														children: "Largeur croissante"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "width-desc",
														children: "Largeur décroissante"
													})
												]
											})]
										}),
										hasActiveFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: resetFilters,
											className: "h-7 px-2.5 text-xs ml-auto",
											children: "Réinitialiser"
										})
									]
								}),
								filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground italic text-center py-8",
									children: "Aucune capture ne correspond aux filtres actifs."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
									children: filtered.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
										className: "border border-border rounded-lg overflow-hidden bg-card",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: c.dataUrl,
											alt: c.name,
											className: "w-full h-auto block",
											loading: "lazy"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
											className: "p-2 text-[11px] text-muted-foreground border-t border-border",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 mb-1 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wide ${c.kind === "grille" ? "bg-primary/10 text-primary" : "bg-accent text-accent-foreground"}`,
													children: c.kind
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center px-1.5 py-0.5 rounded bg-muted text-[9px] font-medium",
													children: [
														c.vpLabel,
														" ",
														c.width,
														"px"
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "break-all",
												children: c.name
											})]
										})]
									}, `cap-${c.index}`))
								})
							]
						});
					})(),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground italic text-center mt-8",
						children: "Les libellés affichés ici sont volontairement exagérés pour le QA, ils ne reflètent pas les libellés réels des badges en production."
					})
				]
			}),
			stagedDef && stagedCase && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: true,
				onOpenChange: () => setStageBadgeId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-sm p-6 sm:p-8",
					"data-staged-badge": stagedCase.id,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "sr-only",
							children: stagedDef.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "sr-only",
							children: [
								"Aperçu du badge ",
								stagedDef.label,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-center pt-4 pb-5 shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeSceauLarge, {
										id: stagedCase.id,
										size: 96
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading font-bold text-lg leading-snug px-2 mb-3 hyphens-auto w-full max-w-full",
									style: {
										overflowWrap: "anywhere",
										wordBreak: "break-word"
									},
									children: stagedDef.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground leading-relaxed mb-3 max-w-full",
									style: {
										overflowWrap: "anywhere",
										wordBreak: "break-word"
									},
									children: stagedDef.tooltip
								}),
								stagedCase.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-semibold mb-1",
									style: { color: stagedDef.iconColor },
									children: [
										"Obtenu ",
										stagedCase.count,
										" fois"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-primary",
									children: "✓ Actif"
								})
							]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { TestBadgesLongLabels as default };
