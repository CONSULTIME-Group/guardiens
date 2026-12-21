import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as HardDrive } from "../_libs/lucide-react79.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as ErrorBoundary } from "./ErrorBoundary-VIOYTXQ4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/TestErrorBoundary-CytLi20_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var probeStorage = (name) => {
	const result = {
		name,
		available: false,
		isMemoryShim: false,
		canWrite: false,
		canRead: false,
		canRemove: false,
		roundtripOk: false
	};
	try {
		const storage = window[name];
		if (!storage) {
			result.error = "API indisponible (window." + name + " = undefined)";
			return result;
		}
		result.available = true;
		result.isMemoryShim = typeof Storage === "undefined" || !(storage instanceof Storage);
		const probeKey = "__guardiens_probe_" + Date.now();
		const probeValue = "ok-" + Math.random().toString(36).slice(2, 8);
		storage.setItem(probeKey, probeValue);
		result.canWrite = true;
		const readBack = storage.getItem(probeKey);
		result.canRead = readBack !== null;
		result.roundtripOk = readBack === probeValue;
		storage.removeItem(probeKey);
		result.canRemove = storage.getItem(probeKey) === null;
	} catch (err) {
		result.error = err instanceof Error ? err.message : String(err);
	}
	return result;
};
/**
* Témoin avec état local + compteur de montages.
* - `count` prouve que l'état React n'est pas réinitialisé.
* - `mountCountRef` prouve que le composant n'a pas été démonté/remonté.
*/
var WitnessSection = ({ label, testId }) => {
	const [count, setCount] = (0, import_react.useState)(0);
	const mountCountRef = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		mountCountRef.current += 1;
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		"data-testid": testId,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					onClick: () => setCount((c) => c + 1),
					"data-testid": `${testId}-increment`,
					children: "Incrémenter"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm text-foreground",
					children: [
						"Compteur :",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							"data-testid": `${testId}-count`,
							className: "font-mono",
							children: count
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-muted-foreground",
					children: [
						"Montages :",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							"data-testid": `${testId}-mounts`,
							className: "font-mono",
							children: mountCountRef.current || 1
						})
					]
				})
			]
		})]
	});
};
/**
* Scénario 1 : "Component is not a function"
* On rend une valeur `undefined` comme s'il s'agissait d'un composant.
*/
var BrokenImport = void 0;
var BadComponentSection = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrokenImport, { label: "Je vais planter" });
/**
* Scénario 2 : "Element type is invalid"
* On passe un objet (et non un composant ou une string) à React.createElement.
* Cela déclenche le message "Element type is invalid: expected a string... but got: object".
*/
var InvalidElementType = { not: "a component" };
var ElementInvalidSection = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InvalidElementType, {});
/**
* Scénario 3 : "Uncaught TypeError"
* On lit une propriété sur `undefined` pendant le rendu -> TypeError classique.
*/
var TypeErrorSection = () => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: (void 0).user.name });
};
var SCENARIOS = [
	{
		key: "bad-component",
		label: "« Component is not a function »",
		description: "Simule un import cassé : un composant vaut `undefined` au moment du rendu."
	},
	{
		key: "element-invalid",
		label: "« Element type is invalid »",
		description: "Simule un export malformé : on passe un objet à la place d'un composant."
	},
	{
		key: "type-error",
		label: "« Uncaught TypeError »",
		description: "Simule une lecture de propriété sur `undefined` pendant le rendu."
	}
];
var TestErrorBoundary = () => {
	const [scenario, setScenario] = (0, import_react.useState)("none");
	const [resetKey, setResetKey] = (0, import_react.useState)(0);
	const [snapshot, setSnapshot] = (0, import_react.useState)(null);
	const [storageResults, setStorageResults] = (0, import_react.useState)(null);
	const [storageRanAt, setStorageRanAt] = (0, import_react.useState)(null);
	const runStorageDiagnostic = () => {
		const results = [probeStorage("localStorage"), probeStorage("sessionStorage")];
		setStorageResults(results);
		setStorageRanAt((/* @__PURE__ */ new Date()).toLocaleTimeString());
		if (typeof console.groupCollapsed === "function") {
			console.groupCollapsed("%c[Storage Diagnostic] Résultats", "color:#2563eb;font-weight:bold;");
			results.forEach((r) => {
				const status = r.available && r.roundtripOk ? "✅ OK" : "⚠️ Problème";
				console.log(`${status}, ${r.name}`, {
					available: r.available,
					isMemoryShim: r.isMemoryShim,
					canWrite: r.canWrite,
					canRead: r.canRead,
					canRemove: r.canRemove,
					roundtripOk: r.roundtripOk,
					error: r.error
				});
			});
			console.groupEnd();
		} else console.log("[Storage Diagnostic]", results);
	};
	const readWitnessState = () => {
		const get = (id) => {
			const el = document.querySelector(`[data-testid="${id}"]`);
			const n = el ? Number(el.textContent) : NaN;
			return Number.isFinite(n) ? n : null;
		};
		return {
			topCount: get("witness-top-count"),
			bottomCount: get("witness-bottom-count"),
			topMounts: get("witness-top-mounts"),
			bottomMounts: get("witness-bottom-mounts")
		};
	};
	const triggerScenario = (key) => {
		setSnapshot(readWitnessState());
		setScenario(key);
	};
	const renderScenario = () => {
		switch (scenario) {
			case "bad-component": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadComponentSection, {});
			case "element-invalid": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ElementInvalidSection, {});
			case "type-error": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeErrorSection, {});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Composant intact. Choisissez un scénario ci-dessus pour déclencher une erreur contrôlée."
			});
		}
	};
	const verification = (() => {
		if (!snapshot || scenario === "none") return null;
		const current = readWitnessState();
		const checks = [
			{
				label: "Compteur témoin haut préservé",
				ok: current.topCount === snapshot.topCount,
				detail: `${snapshot.topCount} → ${current.topCount}`
			},
			{
				label: "Compteur témoin bas préservé",
				ok: current.bottomCount === snapshot.bottomCount,
				detail: `${snapshot.bottomCount} → ${current.bottomCount}`
			},
			{
				label: "Témoin haut non remonté",
				ok: current.topMounts === snapshot.topMounts,
				detail: `${snapshot.topMounts} → ${current.topMounts} montage(s)`
			},
			{
				label: "Témoin bas non remonté",
				ok: current.bottomMounts === snapshot.bottomMounts,
				detail: `${snapshot.bottomMounts} → ${current.bottomMounts} montage(s)`
			}
		];
		return {
			checks,
			allOk: checks.every((c) => c.ok)
		};
	})();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-background p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
			name: "robots",
			content: "noindex,nofollow"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-3xl mx-auto space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl font-bold text-foreground",
						children: "Test ErrorBoundary, scénarios d'erreurs"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Cette page simule plusieurs erreurs de rendu pour vérifier que l'ErrorBoundary affiche bien son UI de dégradation dédiée, sans casser le reste de la page."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Section stable (témoin haut)"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WitnessSection, {
					label: "Incrémentez ce compteur AVANT de déclencher une erreur.",
					testId: "witness-top"
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Zone à risque"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: SCENARIOS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-md border border-border p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium text-foreground",
										children: s.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: s.description
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: scenario === s.key ? "secondary" : "destructive",
									size: "sm",
									onClick: () => triggerScenario(s.key),
									disabled: scenario === s.key,
									className: "shrink-0",
									children: scenario === s.key ? "Déclenché" : "Déclencher"
								})]
							}, s.key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => {
									setScenario("none");
									setResetKey((k) => k + 1);
									setSnapshot(null);
								},
								children: "Réinitialiser la zone"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-md border border-border bg-muted/30 p-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: renderScenario() }, resetKey)
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Seconde section stable (témoin bas)"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WitnessSection, {
					label: "Incrémentez aussi ce compteur AVANT de déclencher une erreur.",
					testId: "witness-bottom"
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					"data-testid": "storage-diagnostic",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-base flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "h-4 w-4 text-muted-foreground" }), "Diagnostic stockage navigateur"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Vérifie l'accès en écriture / lecture / suppression sur",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono text-xs",
										children: "localStorage"
									}),
									" et",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono text-xs",
										children: "sessionStorage"
									}),
									". Utile pour confirmer si le shim mémoire de fallback est actif (preview iframe sandboxée, navigation privée, etc.)."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: runStorageDiagnostic,
									size: "sm",
									"data-testid": "run-storage-diagnostic",
									children: "Lancer le diagnostic"
								}), storageRanAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: ["Dernière exécution : ", storageRanAt]
								})]
							}),
							storageResults && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								"data-testid": "storage-results",
								children: [storageResults.map((r) => {
									const allOk = r.available && r.roundtripOk && r.canRemove;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-md border p-3 " + (allOk ? "border-primary/40 bg-primary/5" : "border-destructive/40 bg-destructive/5"),
										"data-testid": `storage-result-${r.name}`,
										"data-ok": allOk,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 mb-2",
												children: [
													allOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono text-sm font-semibold text-foreground",
														children: r.name
													}),
													r.isMemoryShim && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono",
														children: "shim mémoire"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "space-y-1 text-xs",
												children: [
													["API disponible", r.available],
													["Écriture (setItem)", r.canWrite],
													["Lecture (getItem)", r.canRead],
													["Aller-retour identique", r.roundtripOk],
													["Suppression (removeItem)", r.canRemove]
												].map(([label, ok]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-center gap-2",
													children: [ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 text-destructive" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-foreground",
														children: label
													})]
												}, label))
											}),
											r.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-xs font-mono text-destructive break-all",
												children: r.error
											})
										]
									}, r.name);
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Détails complets également disponibles dans la console navigateur (groupe « Storage Diagnostic »)."
								})]
							})
						]
					})]
				}),
				verification && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: verification.allOk ? "border-primary/40 bg-primary/5" : "border-destructive/40 bg-destructive/5",
					"data-testid": "verification-panel",
					"data-all-ok": verification.allOk,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-base flex items-center gap-2",
						children: [verification.allOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" }), "Vérification automatique des témoins"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1.5 text-sm",
						children: verification.checks.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-2",
							children: [c.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-primary mt-0.5 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-foreground",
								children: [
									c.label,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground font-mono text-xs",
										children: [
											"(",
											c.detail,
											")"
										]
									})
								]
							})]
						}, c.label))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs text-muted-foreground",
						children: "Snapshot pris au moment du déclenchement, comparé à l'état actuel des témoins après le crash isolé par l'ErrorBoundary."
					})] })]
				})
			]
		})]
	});
};
//#endregion
export { TestErrorBoundary as default };
