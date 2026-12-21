import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as readFunctionErrorBody } from "./functionErrorBody-Ils-zmmI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminPrerender-Cm5RuulI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function chunkPrerenderUrls(urls, size = 200) {
	const unique = Array.from(new Set(urls.filter(Boolean)));
	const step = Math.max(1, Math.floor(size));
	const out = [];
	for (let i = 0; i < unique.length; i += step) out.push(unique.slice(i, i + step));
	return out;
}
var SITE = "https://guardiens.fr";
function AdminPrerender() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [filter, setFilter] = (0, import_react.useState)("");
	const [selected, setSelected] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [extra, setExtra] = (0, import_react.useState)("");
	const [running, setRunning] = (0, import_react.useState)(false);
	const [results, setResults] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const [a, c, g] = await Promise.all([
				supabase.from("articles").select("id, slug, title").eq("published", true).order("published_at", { ascending: false }).limit(500),
				supabase.from("seo_city_pages").select("id, slug, city").limit(500),
				supabase.from("city_guides").select("id, slug, city").limit(500)
			]);
			const out = [];
			for (const r of a.data ?? []) if (r.slug) out.push({
				id: `a:${r.id}`,
				slug: r.slug,
				table: "articles",
				url: `${SITE}/actualites/${r.slug}`,
				label: r.title ?? r.slug
			});
			for (const r of c.data ?? []) if (r.slug) out.push({
				id: `c:${r.id}`,
				slug: r.slug,
				table: "seo_city_pages",
				url: `${SITE}/house-sitting/${r.slug}`,
				label: r.city ?? r.slug
			});
			for (const r of g.data ?? []) if (r.slug) out.push({
				id: `g:${r.id}`,
				slug: r.slug,
				table: "city_guides",
				url: `${SITE}/guides/${r.slug}`,
				label: r.city ?? r.slug
			});
			setRows(out);
			setLoading(false);
		})();
	}, []);
	const filtered = (0, import_react.useMemo)(() => {
		const q = filter.trim().toLowerCase();
		if (!q) return rows;
		return rows.filter((r) => r.slug.toLowerCase().includes(q) || r.label.toLowerCase().includes(q) || r.table.includes(q));
	}, [rows, filter]);
	const toggle = (id) => {
		setSelected((s) => {
			const n = new Set(s);
			n.has(id) ? n.delete(id) : n.add(id);
			return n;
		});
	};
	const selectAllFiltered = () => setSelected(new Set(filtered.map((r) => r.id)));
	const clearSelection = () => setSelected(/* @__PURE__ */ new Set());
	const launch = async () => {
		const fromList = rows.filter((r) => selected.has(r.id)).map((r) => r.url);
		const fromExtra = extra.split(/[\s,;\n]+/).map((s) => s.trim()).filter(Boolean);
		const urls = Array.from(/* @__PURE__ */ new Set([...fromList, ...fromExtra]));
		if (urls.length === 0) {
			toast.error("Sélectionnez au moins une page ou saisissez une URL.");
			return;
		}
		setRunning(true);
		setResults([]);
		const batches = chunkPrerenderUrls(urls);
		const all = [];
		try {
			for (let i = 0; i < batches.length; i += 1) {
				const { data, error } = await supabase.functions.invoke("prerender-recache-pending", { body: { urls: batches[i] } });
				if (error) {
					const body = await readFunctionErrorBody(error);
					setResults(all);
					const done = all.filter((r) => r.ok).length;
					toast.error(`Paquet ${i + 1} sur ${batches.length} refusé${body.error ? ` (${body.error})` : ""}. ${done} demande(s) déjà enregistrée(s).`);
					return;
				}
				all.push(...data?.results ?? []);
			}
			setResults(all);
			const ok = all.filter((r) => r.ok).length;
			toast.success(`Rafraîchissement enregistré : ${ok}/${all.length} demandes. Traitement par passages de 15 minutes, selon la file et le budget disponible.`);
		} catch (e) {
			setResults(all);
			toast.error(e instanceof Error ? e.message : "Échec de l'appel");
		} finally {
			setRunning(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: "Re-snapshot Prerender, Admin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Instantanés des pages",
				breadcrumb: [{
					label: "Diagnostic",
					to: "/admin/diagnostics"
				}],
				description: "Demandes de mise à jour des instantanés servis aux moteurs de recherche."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mb-6",
				children: "Les pages sélectionnées rejoignent la file de rafraîchissement. Le traitement passe toutes les 15 minutes, selon le nombre de demandes et le budget disponible. Vérifiez ensuite la réponse publique pour confirmer la nouvelle copie."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Pages SEO en base"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								placeholder: "Filtrer par slug, ville, titre, table…",
								value: filter,
								onChange: (e) => setFilter(e.target.value),
								className: "max-w-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: selectAllFiltered,
								disabled: loading,
								children: [
									"Tout sélectionner (",
									filtered.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								onClick: clearSelection,
								disabled: selected.size === 0,
								children: "Vider"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted-foreground ml-auto",
								children: [
									selected.size,
									" sélectionné(s) · ",
									rows.length,
									" pages au total"
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-h-[420px] overflow-y-auto rounded-md border divide-y",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-4 text-sm text-muted-foreground",
							children: "Chargement…"
						}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-4 text-sm text-muted-foreground",
							children: "Aucune page."
						}) : filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-3 px-3 py-2 hover:bg-accent/40 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								checked: selected.has(r.id),
								onCheckedChange: () => toggle(r.id),
								className: "mt-0.5"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-medium truncate",
									children: r.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground font-mono truncate",
									children: [
										"[",
										r.table,
										"] ",
										r.url
									]
								})]
							})]
						}, r.id))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "URLs/chemins supplémentaires"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: extra,
					onChange: (e) => setExtra(e.target.value),
					placeholder: `Une URL par ligne (ou séparées par des virgules). Ex.\n/actualites/house-sitting-lyon\nhttps://guardiens.fr/pricing`,
					className: "w-full min-h-[100px] rounded-md border bg-background p-3 text-sm font-mono"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-2",
					children: [
						"Les chemins relatifs sont préfixés par ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: SITE
						}),
						"."
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-end mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: launch,
					disabled: running,
					children: running ? "Enregistrement…" : "Demander le rafraîchissement"
				})
			}),
			results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Résultats"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-md border divide-y",
				children: results.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block w-2 h-2 rounded-full " + (r.ok ? "bg-emerald-500" : "bg-destructive") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs flex-1 truncate",
							children: r.url
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: r.queued ? "Enregistrée" : r.ok ? `OK ${r.status ?? ""}` : r.error ?? `KO ${r.status ?? ""}`
						})
					]
				}, i))
			}) })] })
		]
	});
}
//#endregion
export { AdminPrerender as default };
