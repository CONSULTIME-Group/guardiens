import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as getCategoryByBankIndex, n as HERO_ANCHORS, o as getMobileByIndex, r as HERO_BANK } from "./heroBank-Cw4tEII8.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as Maximize2 } from "../_libs/lucide-react108.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { n as ZoomIn, t as ZoomOut } from "../_libs/lucide-react169.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TestHeroGallery-DRoONVyj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* /test/hero-gallery
* ----------------------------------------------------------------------------
* Page de QA visuelle des 100 illustrations hero. Sert à :
*   - Vérifier rapidement la cohérence du recadrage par ancrage
*     (left/center/right) sur tous les profils
*   - Repérer les artefacts résiduels (spirales, texte parasite, faces tronquées)
*   - Comparer le rendu "réel" (mêmes dimensions / scale / object-position que
*     PublicSitterProfile) à l'image brute en mode fit-contain
*   - Filtrer par catégorie thématique et par ancrage
*
* NB : page hors-app, non liée dans la navigation. Accès direct par URL.
*/
var CATEGORY_ORDER = {
	animals: 0,
	home: 1,
	mutual_aid: 2,
	village: 3
};
var ANCHOR_ORDER = {
	left: 0,
	center: 1,
	right: 2
};
function stableHash(n) {
	let h = n + 2654435769 | 0;
	h = Math.imul(h ^ h >>> 16, 2246822507);
	h = Math.imul(h ^ h >>> 13, 3266489909);
	return (h ^ h >>> 16) >>> 0;
}
var CATEGORY_LABELS = {
	animals: "Animaux & plantes",
	home: "Maison",
	mutual_aid: "Entraide",
	village: "Village & partage"
};
var CATEGORY_COLORS = {
	animals: "bg-emerald-100 text-emerald-900 border-emerald-200",
	home: "bg-amber-100 text-amber-900 border-amber-200",
	mutual_aid: "bg-rose-100 text-rose-900 border-rose-200",
	village: "bg-sky-100 text-sky-900 border-sky-200"
};
var ANCHOR_LABELS = {
	left: "← Left",
	center: "· Center",
	right: "Right →"
};
function TestHeroGallery() {
	const [viewMode, setViewMode] = (0, import_react.useState)("rendered");
	const [anchorFilter, setAnchorFilter] = (0, import_react.useState)("all");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("all");
	const [sortBy, setSortBy] = (0, import_react.useState)("num-asc");
	const [zoomIdx, setZoomIdx] = (0, import_react.useState)(null);
	const [pageIdx, setPageIdx] = (0, import_react.useState)(null);
	const items = (0, import_react.useMemo)(() => HERO_BANK.map((src, idx) => ({
		idx,
		fileNum: idx + 1,
		src,
		mobileSrc: getMobileByIndex(idx),
		anchor: HERO_ANCHORS[idx] ?? "center",
		category: getCategoryByBankIndex(idx)
	})), []);
	const filtered = (0, import_react.useMemo)(() => {
		return [...items.filter((it) => {
			if (anchorFilter !== "all" && it.anchor !== anchorFilter) return false;
			if (categoryFilter !== "all" && it.category !== categoryFilter) return false;
			return true;
		})].sort((a, b) => {
			switch (sortBy) {
				case "num-desc": return b.fileNum - a.fileNum;
				case "category": return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] || a.fileNum - b.fileNum;
				case "anchor": return ANCHOR_ORDER[a.anchor] - ANCHOR_ORDER[b.anchor] || a.fileNum - b.fileNum;
				case "shuffle": return stableHash(a.idx) - stableHash(b.idx);
				default: return a.fileNum - b.fileNum;
			}
		});
	}, [
		items,
		anchorFilter,
		categoryFilter,
		sortBy
	]);
	const stats = (0, import_react.useMemo)(() => {
		const byCat = {
			animals: 0,
			home: 0,
			mutual_aid: 0,
			village: 0
		};
		const byAnchor = {
			left: 0,
			center: 0,
			right: 0
		};
		for (const it of items) {
			byCat[it.category]++;
			byAnchor[it.anchor]++;
		}
		return {
			byCat,
			byAnchor
		};
	}, [items]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "QA, Galerie hero (100 images)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex,nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-7xl mx-auto px-4 py-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-4 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-xl font-heading font-bold",
							children: [
								"Galerie hero, ",
								filtered.length,
								" / ",
								items.length
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Banque utilisée par les profils gardiens. Filtrez et comparez le rendu réel au brut."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 text-xs",
							children: Object.keys(stats.byCat).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[c]}`,
								children: [
									CATEGORY_LABELS[c],
									" : ",
									stats.byCat[c]
								]
							}, c))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4 flex-wrap text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-1.5 bg-muted rounded-md p-1",
								children: ["rendered", "raw"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setViewMode(m),
									className: `px-3 py-1 rounded text-xs font-medium transition-colors ${viewMode === m ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`,
									children: m === "rendered" ? "Rendu réel" : "Image brute"
								}, m))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Catégorie :"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: categoryFilter,
									onChange: (e) => setCategoryFilter(e.target.value),
									className: "text-xs bg-card border border-border rounded px-2 py-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "all",
											children: [
												"Toutes (",
												items.length,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "animals",
											children: [
												"Animaux & plantes (",
												stats.byCat.animals,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "home",
											children: [
												"Maison (",
												stats.byCat.home,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "mutual_aid",
											children: [
												"Entraide (",
												stats.byCat.mutual_aid,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "village",
											children: [
												"Village & partage (",
												stats.byCat.village,
												")"
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Ancrage :"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: anchorFilter,
									onChange: (e) => setAnchorFilter(e.target.value),
									className: "text-xs bg-card border border-border rounded px-2 py-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "all",
											children: "Tous"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "left",
											children: [
												"Left (",
												stats.byAnchor.left,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "center",
											children: [
												"Center (",
												stats.byAnchor.center,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "right",
											children: [
												"Right (",
												stats.byAnchor.right,
												")"
											]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Trier :"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: sortBy,
									onChange: (e) => setSortBy(e.target.value),
									className: "text-xs bg-card border border-border rounded px-2 py-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "num-asc",
											children: [
												"Numéro ↑ (001 → ",
												items.length,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: "num-desc",
											children: [
												"Numéro ↓ (",
												items.length,
												" → 001)"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "category",
											children: "Par thème (animaux → village)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "anchor",
											children: "Par ancrage (left → right)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "shuffle",
											children: "Aléatoire stable"
										})
									]
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-7xl mx-auto px-4 py-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: filtered.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroCard, {
						item: it,
						viewMode,
						onZoom: () => setZoomIdx(i),
						onOpenPage: () => setPageIdx(i)
					}, it.idx))
				}), filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-center text-muted-foreground py-20",
					children: "Aucune image ne correspond à ces filtres."
				})]
			}),
			zoomIdx !== null && filtered[zoomIdx] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroZoomModal, {
				item: filtered[zoomIdx],
				hasPrev: zoomIdx > 0,
				hasNext: zoomIdx < filtered.length - 1,
				onPrev: () => setZoomIdx((i) => i !== null && i > 0 ? i - 1 : i),
				onNext: () => setZoomIdx((i) => i !== null && i < filtered.length - 1 ? i + 1 : i),
				onClose: () => setZoomIdx(null)
			}),
			pageIdx !== null && filtered[pageIdx] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroFullPageModal, {
				item: filtered[pageIdx],
				prevItem: pageIdx > 0 ? filtered[pageIdx - 1] : null,
				nextItem: pageIdx < filtered.length - 1 ? filtered[pageIdx + 1] : null,
				hasPrev: pageIdx > 0,
				hasNext: pageIdx < filtered.length - 1,
				onPrev: () => setPageIdx((i) => i !== null && i > 0 ? i - 1 : i),
				onNext: () => setPageIdx((i) => i !== null && i < filtered.length - 1 ? i + 1 : i),
				onClose: () => setPageIdx(null)
			})
		]
	});
}
function HeroCard({ item, viewMode, onZoom, onOpenPage }) {
	const objectPosition = item.anchor === "left" ? "20% 42%" : item.anchor === "right" ? "80% 42%" : "50% 42%";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "notebook-card notebook-card-paper relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onZoom,
				title: "Cliquer pour zoomer en plein écran",
				className: "relative block w-full bg-[#FBF6EC] overflow-hidden cursor-zoom-in group focus:outline-none focus:ring-2 focus:ring-primary",
				style: { aspectRatio: "1536 / 340" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.src,
						srcSet: item.mobileSrc ? `${item.mobileSrc} 768w, ${item.src} 1536w` : void 0,
						sizes: "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw",
						alt: `Hero #${item.fileNum}`,
						loading: "lazy",
						decoding: "async",
						width: 1536,
						height: 544,
						className: viewMode === "rendered" ? "w-full h-full object-cover scale-[1.08]" : "w-full h-full object-contain",
						style: viewMode === "rendered" ? { objectPosition } : void 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-6 h-6 text-white drop-shadow-lg" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute top-1.5 left-2.5 text-[15px] sm:text-[16px] font-bold tracking-wide select-none pointer-events-none",
						style: {
							fontFamily: "\"Caveat\", \"Kalam\", \"Bradley Hand\", \"Segoe Print\", \"Comic Sans MS\", cursive",
							color: "hsl(220 70% 35%)",
							textShadow: "0 1px 0 hsl(0 0% 100% / 0.6)",
							transform: "rotate(-4deg)",
							transformOrigin: "left center"
						},
						"aria-label": `Hero numéro ${item.fileNum} sur ${HERO_BANK.length}`,
						children: [
							"n° ",
							String(item.fileNum).padStart(3, "0"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "opacity-60 font-normal",
								children: [" / ", HERO_BANK.length]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `absolute top-2 right-2 text-[10px] font-mono px-1.5 py-0.5 rounded shadow border ${item.anchor === "left" ? "bg-blue-100 text-blue-900 border-blue-200" : item.anchor === "right" ? "bg-purple-100 text-purple-900 border-purple-200" : "bg-slate-100 text-slate-700 border-slate-200"}`,
						children: ANCHOR_LABELS[item.anchor]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3 py-2 flex items-center justify-between gap-2 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `px-2 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[item.category]}`,
					children: CATEGORY_LABELS[item.category]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenPage,
						title: "Ouvrir en pleine page (carnet entier + détails)",
						className: "inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border text-[10px] font-medium hover:bg-muted transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-3 h-3" }), "Pleine page"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground font-mono text-[10px] truncate",
						children: ["hero-", String(item.fileNum).padStart(2, "0")]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "notebook-card-edge",
				"aria-hidden": "true"
			})
		]
	});
}
/**
* HeroZoomModal
* --------------------------------------------------------------------------
* Affiche l'image en plein écran avec contrôles de zoom :
*   - Boutons +/- et Reset
*   - Molette de souris (zoom centré sur le curseur)
*   - Pinch-to-zoom tactile (deux doigts) + drag à un doigt
*   - Drag à la souris quand zoomé
*   - Double-clic / double-tap pour toggle 1×/2.5×
*   - Flèches ←/→ pour naviguer entre images, Échap pour fermer
*
* En complément, on superpose les guides d'ancrage (lignes verticales à
* 20 % / 50 % / 80 % et ligne horizontale à 42 %) afin de vérifier
* précisément le cadrage produit par object-position.
*/
function HeroZoomModal({ item, hasPrev, hasNext, onPrev, onNext, onClose }) {
	const MIN_SCALE = 1;
	const MAX_SCALE = 8;
	const [scale, setScale] = (0, import_react.useState)(1);
	const [tx, setTx] = (0, import_react.useState)(0);
	const [ty, setTy] = (0, import_react.useState)(0);
	const [showGuides, setShowGuides] = (0, import_react.useState)(true);
	const containerRef = (0, import_react.useRef)(null);
	const imgRef = (0, import_react.useRef)(null);
	const dragRef = (0, import_react.useRef)(null);
	const pinchRef = (0, import_react.useRef)(null);
	const lastTapRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		setScale(1);
		setTx(0);
		setTy(0);
	}, [item.idx]);
	const reset = (0, import_react.useCallback)(() => {
		setScale(1);
		setTx(0);
		setTy(0);
	}, []);
	const clamp = (0, import_react.useCallback)((nextScale, nextTx, nextTy) => {
		const el = containerRef.current;
		if (!el) return {
			tx: nextTx,
			ty: nextTy
		};
		const w = el.clientWidth;
		const h = el.clientHeight;
		const overflowX = w * (nextScale - 1) / 2;
		const overflowY = h * (nextScale - 1) / 2;
		return {
			tx: Math.max(-overflowX, Math.min(overflowX, nextTx)),
			ty: Math.max(-overflowY, Math.min(overflowY, nextTy))
		};
	}, []);
	const zoomAt = (0, import_react.useCallback)((clientX, clientY, nextScale) => {
		const el = containerRef.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const cx = clientX - rect.left - rect.width / 2;
		const cy = clientY - rect.top - rect.height / 2;
		const ratio = nextScale / scale;
		const newTx = cx - (cx - tx) * ratio;
		const newTy = cy - (cy - ty) * ratio;
		const clamped = clamp(nextScale, newTx, newTy);
		setScale(nextScale);
		setTx(clamped.tx);
		setTy(clamped.ty);
	}, [
		scale,
		tx,
		ty,
		clamp
	]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
			else if (e.key === "ArrowLeft" && hasPrev) onPrev();
			else if (e.key === "ArrowRight" && hasNext) onNext();
			else if (e.key === "+" || e.key === "=") {
				const next = Math.min(MAX_SCALE, scale * 1.4);
				const el = containerRef.current;
				if (el) {
					const r = el.getBoundingClientRect();
					zoomAt(r.left + r.width / 2, r.top + r.height / 2, next);
				}
			} else if (e.key === "-") {
				const next = Math.max(MIN_SCALE, scale / 1.4);
				const el = containerRef.current;
				if (el) {
					const r = el.getBoundingClientRect();
					zoomAt(r.left + r.width / 2, r.top + r.height / 2, next);
				}
			} else if (e.key === "0") reset();
			else if (e.key === "g" || e.key === "G") setShowGuides((v) => !v);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		scale,
		hasPrev,
		hasNext,
		onPrev,
		onNext,
		onClose,
		zoomAt,
		reset
	]);
	(0, import_react.useEffect)(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prev;
		};
	}, []);
	const onWheel = (e) => {
		e.preventDefault();
		const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
		const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
		zoomAt(e.clientX, e.clientY, next);
	};
	const activePointers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const onPointerDown = (e) => {
		e.target.setPointerCapture(e.pointerId);
		activePointers.current.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		});
		if (activePointers.current.size === 2) {
			const pts = Array.from(activePointers.current.values());
			const dx = pts[1].x - pts[0].x;
			const dy = pts[1].y - pts[0].y;
			pinchRef.current = {
				startDist: Math.hypot(dx, dy),
				startScale: scale,
				centerX: (pts[0].x + pts[1].x) / 2,
				centerY: (pts[0].y + pts[1].y) / 2,
				tx0: tx,
				ty0: ty
			};
			dragRef.current = null;
		} else if (activePointers.current.size === 1) {
			dragRef.current = {
				startX: e.clientX,
				startY: e.clientY,
				tx0: tx,
				ty0: ty
			};
			if (e.pointerType === "touch") {
				const now = Date.now();
				if (now - lastTapRef.current < 300) {
					const next = scale > 1.5 ? 1 : 2.5;
					if (next === 1) reset();
					else zoomAt(e.clientX, e.clientY, next);
					lastTapRef.current = 0;
				} else lastTapRef.current = now;
			}
		}
	};
	const onPointerMove = (e) => {
		if (!activePointers.current.has(e.pointerId)) return;
		activePointers.current.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		});
		if (pinchRef.current && activePointers.current.size === 2) {
			const pts = Array.from(activePointers.current.values());
			const dx = pts[1].x - pts[0].x;
			const dy = pts[1].y - pts[0].y;
			const ratio = Math.hypot(dx, dy) / pinchRef.current.startDist;
			const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, pinchRef.current.startScale * ratio));
			zoomAt(pinchRef.current.centerX, pinchRef.current.centerY, next);
			return;
		}
		if (dragRef.current && activePointers.current.size === 1 && scale > 1) {
			const ndx = e.clientX - dragRef.current.startX;
			const ndy = e.clientY - dragRef.current.startY;
			const clamped = clamp(scale, dragRef.current.tx0 + ndx, dragRef.current.ty0 + ndy);
			setTx(clamped.tx);
			setTy(clamped.ty);
		}
	};
	const onPointerUp = (e) => {
		activePointers.current.delete(e.pointerId);
		if (activePointers.current.size < 2) pinchRef.current = null;
		if (activePointers.current.size === 0) dragRef.current = null;
	};
	const onDoubleClick = (e) => {
		const next = scale > 1.5 ? 1 : 2.5;
		if (next === 1) reset();
		else zoomAt(e.clientX, e.clientY, next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Zoom hero #${item.fileNum}`,
		className: "fixed inset-0 z-50 bg-black/95 flex flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 px-4 py-2 text-white text-sm border-b border-white/10 bg-black/60",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono font-bold",
					children: ["#", String(item.fileNum).padStart(3, "0")]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-white/60 truncate",
					children: [
						CATEGORY_LABELS[item.category],
						" · ",
						ANCHOR_LABELS[item.anchor]
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							const el = containerRef.current;
							if (!el) return;
							const r = el.getBoundingClientRect();
							const next = Math.max(MIN_SCALE, scale / 1.4);
							zoomAt(r.left + r.width / 2, r.top + r.height / 2, next);
						},
						className: "p-2 hover:bg-white/10 rounded transition-colors",
						title: "Zoom arrière (-)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomOut, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-mono w-12 text-center tabular-nums",
						children: [scale.toFixed(2), "×"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							const el = containerRef.current;
							if (!el) return;
							const r = el.getBoundingClientRect();
							const next = Math.min(MAX_SCALE, scale * 1.4);
							zoomAt(r.left + r.width / 2, r.top + r.height / 2, next);
						},
						className: "p-2 hover:bg-white/10 rounded transition-colors",
						title: "Zoom avant (+)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ZoomIn, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: reset,
						className: "p-2 hover:bg-white/10 rounded transition-colors",
						title: "Réinitialiser (0)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowGuides((v) => !v),
						className: `px-2 py-1 ml-1 text-[11px] rounded border transition-colors ${showGuides ? "bg-white/15 border-white/30" : "border-white/20 hover:bg-white/10"}`,
						title: "Afficher / masquer les guides d'ancrage (G)",
						children: "Guides"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "p-2 ml-2 hover:bg-white/10 rounded transition-colors",
						title: "Fermer (Échap)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: containerRef,
			onWheel,
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
			onDoubleClick,
			className: "relative flex-1 overflow-hidden touch-none select-none",
			style: { cursor: scale > 1 ? dragRef.current ? "grabbing" : "grab" : "zoom-in" },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 flex items-center justify-center",
					style: {
						transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
						transformOrigin: "center center",
						transition: dragRef.current || pinchRef.current ? "none" : "transform 120ms ease-out"
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						ref: imgRef,
						src: item.src,
						alt: `Hero #${item.fileNum} (zoom)`,
						draggable: false,
						className: "max-w-full max-h-full object-contain pointer-events-none",
						style: { imageRendering: scale > 3 ? "pixelated" : "auto" }
					})
				}),
				showGuides && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute inset-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-0 bottom-0 border-l border-dashed border-blue-400/70",
							style: { left: "20%" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-0 bottom-0 border-l border-dashed border-white/40",
							style: { left: "50%" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-0 bottom-0 border-l border-dashed border-purple-400/70",
							style: { left: "80%" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-0 right-0 border-t border-dashed border-emerald-400/70",
							style: { top: "42%" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-2 left-2 text-[10px] text-white/70 font-mono space-x-3 bg-black/40 px-2 py-1 rounded",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-blue-300",
									children: ", 20% (left)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white/70",
									children: ", 50% (center)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-purple-300",
									children: ", 80% (right)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-emerald-300",
									children: ", 42% Y"
								})
							]
						})
					]
				}),
				hasPrev && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onPrev,
					className: "absolute left-2 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors",
					title: "Image précédente (←)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-5 h-5" })
				}),
				hasNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onNext,
					className: "absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors",
					title: "Image suivante (→)",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute bottom-2 right-2 text-[10px] text-white/50 font-mono bg-black/40 px-2 py-1 rounded",
					children: "molette / pinch · drag · double-clic · ← → · Échap"
				})
			]
		})]
	});
}
/**
* HeroFullPageModal
* --------------------------------------------------------------------------
* Mode contemplatif : présente le carnet hero dans son intégralité (object-contain
* sur fond papier #FBF6EC, spirales et marges pleinement visibles), accompagné
* d'un panneau "détails du profil" (catégorie, ancrage, dimensions, sources
* desktop/mobile, hashing déterministe).
*
* Différence avec HeroZoomModal : pas de pinch/zoom interactif → on privilégie
* la lisibilité globale et la lecture des métadonnées plutôt que l'inspection
* pixel par pixel.
*
* Layout responsive : mobile = carnet en haut + détails en dessous (scroll
* vertical) ; desktop ≥ lg = carnet à gauche (2/3) + panneau à droite (1/3).
*/
function HeroFullPageModal({ item, prevItem, nextItem, hasPrev, hasNext, onPrev, onNext, onClose }) {
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
			else if (e.key === "ArrowLeft" && hasPrev) onPrev();
			else if (e.key === "ArrowRight" && hasNext) onNext();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		hasPrev,
		hasNext,
		onPrev,
		onNext,
		onClose
	]);
	(0, import_react.useEffect)(() => {
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prev;
		};
	}, []);
	const inFlight = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	(0, import_react.useEffect)(() => {
		const sources = [
			prevItem?.src,
			prevItem?.mobileSrc,
			nextItem?.src,
			nextItem?.mobileSrc
		].filter((s) => Boolean(s));
		if (sources.length === 0) return;
		let cancelled = false;
		const startedHere = [];
		for (const src of sources) {
			if (inFlight.current.has(src)) continue;
			const ctrl = new AbortController();
			inFlight.current.set(src, ctrl);
			startedHere.push(ctrl);
			fetch(src, {
				signal: ctrl.signal,
				cache: "force-cache",
				priority: "low"
			}).then((res) => {
				if (!cancelled && res.ok) return res.blob();
				return null;
			}).catch(() => {}).finally(() => {
				inFlight.current.delete(src);
			});
		}
		return () => {
			cancelled = true;
			for (const ctrl of startedHere) ctrl.abort();
		};
	}, [
		prevItem?.src,
		prevItem?.mobileSrc,
		nextItem?.src,
		nextItem?.mobileSrc
	]);
	(0, import_react.useEffect)(() => {
		const registry = inFlight.current;
		return () => {
			for (const ctrl of registry.values()) ctrl.abort();
			registry.clear();
		};
	}, []);
	const fileBaseName = item.src.split("/").pop() ?? item.src;
	const mobileFileName = item.mobileSrc?.split("/").pop();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Pleine page hero #${item.fileNum}`,
		className: "fixed inset-0 z-50 bg-black/90 flex flex-col animate-fade-in",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 px-4 py-2 text-white text-sm border-b border-white/10 bg-black/60",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, { className: "w-4 h-4 opacity-70" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: "Pleine page"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-white/60 truncate",
						children: [
							"#",
							String(item.fileNum).padStart(3, "0"),
							" ·",
							" ",
							CATEGORY_LABELS[item.category]
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				className: "p-2 hover:bg-white/10 rounded transition-colors",
				title: "Fermer (Échap)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex-1 overflow-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-full flex flex-col lg:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex-1 lg:basis-2/3 flex items-center justify-center p-3 sm:p-6 lg:p-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full max-w-5xl notebook-card notebook-card-paper",
							style: { aspectRatio: "1536 / 544" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.src,
									srcSet: item.mobileSrc ? `${item.mobileSrc} 768w, ${item.src} 1536w` : void 0,
									sizes: "(max-width: 1023px) 100vw, 66vw",
									alt: `Hero #${item.fileNum}, vue pleine page`,
									width: 1536,
									height: 544,
									loading: "eager",
									decoding: "async",
									className: "w-full h-full object-contain object-center"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "absolute top-2 left-3 text-[18px] sm:text-[22px] font-bold tracking-wide select-none pointer-events-none",
									style: {
										fontFamily: "\"Caveat\", \"Kalam\", \"Bradley Hand\", \"Segoe Print\", \"Comic Sans MS\", cursive",
										color: "hsl(220 70% 35%)",
										textShadow: "0 1px 0 hsl(0 0% 100% / 0.6)",
										transform: "rotate(-4deg)",
										transformOrigin: "left center"
									},
									children: [
										"n° ",
										String(item.fileNum).padStart(3, "0"),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "opacity-60 font-normal",
											children: [" / ", HERO_BANK.length]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "notebook-card-edge",
									"aria-hidden": "true"
								})
							]
						}),
						hasPrev && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onPrev,
							className: "absolute left-2 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors",
							title: "Image précédente (←)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-5 h-5" })
						}),
						hasNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onNext,
							className: "absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors",
							title: "Image suivante (→)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-5 h-5" })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "lg:basis-1/3 lg:max-w-md w-full bg-card text-foreground border-t lg:border-t-0 lg:border-l border-border p-4 sm:p-6 space-y-5 overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase tracking-wider text-muted-foreground mb-1",
								children: "Détails du profil hero"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-2xl font-heading font-bold",
								children: ["Hero n°", String(item.fileNum).padStart(3, "0")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground mt-1",
								children: [
									item.fileNum,
									" sur ",
									HERO_BANK.length,
									" illustrations de la banque"
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
							label: "Catégorie",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `inline-flex px-2 py-0.5 rounded-full border text-xs font-medium ${CATEGORY_COLORS[item.category]}`,
								children: CATEGORY_LABELS[item.category]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DetailRow, {
							label: "Ancrage horizontal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `inline-flex px-2 py-0.5 rounded text-xs font-mono border ${item.anchor === "left" ? "bg-blue-100 text-blue-900 border-blue-200" : item.anchor === "right" ? "bg-purple-100 text-purple-900 border-purple-200" : "bg-slate-100 text-slate-700 border-slate-200"}`,
								children: ANCHOR_LABELS[item.anchor]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Détermine `object-position` quand le hero est rogné en mode rendu réel sur la page profil."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DetailRow, {
							label: "Dimensions natives",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-xs",
								children: "1536 × 544 px"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Ratio ≈ 2.82, pleine largeur du hero profil."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
							label: "Source desktop",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "block text-[11px] font-mono break-all bg-muted px-2 py-1 rounded",
								children: fileBaseName
							})
						}),
						mobileFileName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
							label: "Source mobile (≤768w)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "block text-[11px] font-mono break-all bg-muted px-2 py-1 rounded",
								children: mobileFileName
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DetailRow, {
							label: "Index banque",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-xs",
								children: [
									"HERO_BANK[",
									item.idx,
									"] · fichier hero-",
									String(item.fileNum).padStart(2, "0")
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mt-1",
								children: "Sélection déterministe par hash du `sitterId` + pondération des catégories configurée dans l'admin."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-2 border-t border-border",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: "Astuce : ← / → pour naviguer · Échap pour fermer."
							})
						})
					]
				})]
			})
		})]
	});
}
function DetailRow({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 font-semibold",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children })] });
}
//#endregion
export { TestHeroGallery as default };
