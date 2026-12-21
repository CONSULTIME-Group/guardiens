import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { a as Pager, c as usePagedSearch, o as SearchInput } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminDepartments-DHQzcunS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminDepartments = () => {
	const queryClient = useQueryClient();
	const [department, setDepartment] = (0, import_react.useState)("");
	const [region, setRegion] = (0, import_react.useState)("");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [batchRunning, setBatchRunning] = (0, import_react.useState)(false);
	const [batchProgress, setBatchProgress] = (0, import_react.useState)(null);
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	const [pendingUnpublish, setPendingUnpublish] = (0, import_react.useState)(null);
	const logAdminAction = async (payload) => {
		const { data: userData } = await supabase.auth.getUser();
		const admin_id = userData?.user?.id;
		if (!admin_id) return;
		await supabase.from("admin_action_logs").insert({
			admin_id,
			...payload
		});
	};
	const { data: pages = [], isLoading } = useQuery({
		queryKey: ["admin-departments"],
		queryFn: async () => {
			const { data, error } = await supabase.from("seo_department_pages").select("*").order("department");
			if (error) throw error;
			return data || [];
		}
	});
	const generatePage = async () => {
		if (!department) return;
		setGenerating(true);
		try {
			const { data, error } = await supabase.functions.invoke("generate-department-page", { body: {
				department,
				region: region.trim() || void 0
			} });
			if (error) throw error;
			toast.success(`Page département générée pour ${data.department}`);
			setDepartment("");
			setRegion("");
			queryClient.invalidateQueries({ queryKey: ["admin-departments"] });
		} catch (err) {
			toast.error("Erreur: " + err.message);
		} finally {
			setGenerating(false);
		}
	};
	const handleBatchAll = async () => {
		if (batchRunning) return;
		const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
		const existing = new Set(pages.map((p) => slugify(p.department)));
		const todo = Object.values(DEPT_NAMES).filter((name) => !existing.has(slugify(name)));
		if (todo.length === 0) {
			toast.success("Tous les départements sont déjà générés.");
			return;
		}
		setBatchRunning(true);
		setBatchProgress({
			done: 0,
			total: todo.length,
			ok: 0,
			failed: 0
		});
		let ok = 0, failed = 0;
		for (let i = 0; i < todo.length; i++) {
			try {
				const { error } = await supabase.functions.invoke("generate-department-page", { body: { department: todo[i] } });
				if (error) failed++;
				else ok++;
			} catch {
				failed++;
			}
			setBatchProgress({
				done: i + 1,
				total: todo.length,
				ok,
				failed
			});
			await new Promise((r) => setTimeout(r, 1500));
		}
		setBatchRunning(false);
		toast.success(`Batch terminé : ${ok} créés, ${failed} échecs`);
		queryClient.invalidateQueries({ queryKey: ["admin-departments"] });
	};
	const toggleMutation = useMutation({
		mutationFn: async ({ id, published }) => {
			const { error } = await supabase.from("seo_department_pages").update({ published }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: (_, vars) => {
			queryClient.invalidateQueries({ queryKey: ["admin-departments"] });
			toast.success(vars.published ? "Page publiée" : "Page dépubliée");
		},
		onError: (err) => toast.error("Erreur: " + err.message)
	});
	const deleteMutation = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("seo_department_pages").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-departments"] });
			toast.success("Page département supprimée");
			setPendingDelete(null);
		},
		onError: (err) => toast.error("Erreur: " + err.message)
	});
	const paged = usePagedSearch(pages ?? [], (p) => `${p.department ?? ""} ${p.region ?? ""}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Départements",
				description: `${pages.length} pages départements`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Générer une page département"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Département (ex: Rhône)",
							value: department,
							onChange: (e) => setDepartment(e.target.value),
							className: "w-56"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Région (optionnel)",
							value: region,
							onChange: (e) => setRegion(e.target.value),
							className: "w-56"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: generatePage,
							disabled: !department || generating || batchRunning,
							className: "gap-2",
							children: [generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), generating ? "Génération..." : "Générer"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md border border-dashed p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-sm",
							children: "Génération par lot"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Génère les pages des 101 départements français (DOM-TOM inclus). Départements déjà créés ignorés. ~3 min."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: batchRunning || generating,
								variant: "secondary",
								className: "gap-2",
								children: [batchRunning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4" }), "Générer tous les départements"]
							}),
							title: "Générer les pages des 101 départements ?",
							description: "Les départements déjà créés sont ignorés. La génération dure environ 3 minutes et consomme des crédits IA.",
							confirmLabel: "Lancer la génération",
							onConfirm: handleBatchAll
						})]
					}), batchProgress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							"Progression : ",
							batchProgress.done,
							" / ",
							batchProgress.total,
							" · ",
							batchProgress.ok,
							" OK · ",
							batchProgress.failed,
							" échecs"
						]
					})]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchInput, {
					value: paged.query,
					onChange: paged.setQuery,
					placeholder: "Rechercher un département"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm text-muted-foreground",
					children: [paged.total, " résultats"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pager, {
				page: paged.page,
				total: paged.total,
				onPage: paged.setPage
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 bg-muted animate-pulse rounded-lg" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [paged.visible.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4 bg-card border border-border rounded-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4 text-primary shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground",
								children: p.department
							}), p.region && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: p.region
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: p.published,
							disabled: toggleMutation.isPending,
							onCheckedChange: (checked) => {
								if (!checked) setPendingUnpublish(p);
								else toggleMutation.mutate({
									id: p.id,
									published: true
								});
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/departement/${p.slug}`,
							target: "_blank",
							rel: "noopener",
							className: "text-muted-foreground hover:text-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => setPendingDelete(p),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
						})
					]
				}, p.id)), pages.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-muted-foreground py-8",
					children: "Aucune page département créée."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingDelete,
				onOpenChange: (o) => !o && setPendingDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer cette page département ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"La page de ",
					pendingDelete?.department,
					" sera définitivement supprimée."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: () => pendingDelete && deleteMutation.mutate(pendingDelete.id),
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: "Supprimer"
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingUnpublish,
				onOpenChange: (o) => !o && setPendingUnpublish(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dépublier cette page département ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"La page de ",
					pendingUnpublish?.department,
					", potentiellement indexée par Google, sera retirée du site public."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const p = pendingUnpublish;
						if (!p) return;
						setPendingUnpublish(null);
						await toggleMutation.mutateAsync({
							id: p.id,
							published: false
						});
						await logAdminAction({
							action: "content_unpublish",
							target_type: "department",
							target_id: p.id,
							metadata: { title: p.department }
						});
					},
					children: "Dépublier"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminDepartments as default };
