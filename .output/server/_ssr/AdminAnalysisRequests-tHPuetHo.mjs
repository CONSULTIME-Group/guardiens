import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as formatDistanceToNow } from "../_libs/date-fns19.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminAnalysisRequests-tHPuetHo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = [
	{
		key: "new",
		label: "Nouvelles",
		next: "in_progress"
	},
	{
		key: "in_progress",
		label: "En cours",
		next: "done",
		prev: "new"
	},
	{
		key: "done",
		label: "Livrées",
		next: "archived",
		prev: "in_progress"
	},
	{
		key: "archived",
		label: "Archivées",
		prev: "done"
	}
];
var TYPE_LABELS = {
	city: "Ville",
	breed: "Race",
	places: "Lieux",
	other: "Autre"
};
var TYPE_COLORS = {
	city: "bg-info/10 text-info border-info/30",
	breed: "bg-warning/10 text-warning border-warning/30",
	places: "bg-success/10 text-success border-success/30",
	other: "bg-muted text-muted-foreground border-border"
};
function AdminAnalysisRequests() {
	const queryClient = useQueryClient();
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("all");
	const { data: requests = [], isLoading } = useQuery({
		queryKey: ["admin-analysis-requests"],
		queryFn: async () => {
			const { data, error } = await supabase.from("analysis_requests").select("*").order("created_at", { ascending: false });
			if (error) throw error;
			return data || [];
		}
	});
	const filtered = (0, import_react.useMemo)(() => typeFilter === "all" ? requests : requests.filter((r) => r.request_type === typeFilter), [requests, typeFilter]);
	const byStatus = (0, import_react.useMemo)(() => {
		const map = {
			new: [],
			in_progress: [],
			done: [],
			archived: []
		};
		filtered.forEach((r) => map[r.status]?.push(r));
		return map;
	}, [filtered]);
	const kpi = (0, import_react.useMemo)(() => {
		const total30 = requests.filter((r) => Date.now() - new Date(r.created_at).getTime() < 2592e6).length;
		const delivered = requests.filter((r) => r.delivered_at);
		const medianDays = delivered.length === 0 ? null : (() => {
			const days = delivered.map((r) => (new Date(r.delivered_at).getTime() - new Date(r.created_at).getTime()) / 864e5).sort((a, b) => a - b);
			return days[Math.floor(days.length / 2)];
		})();
		const byType = {
			city: 0,
			breed: 0,
			places: 0,
			pros: 0,
			other: 0
		};
		requests.forEach((r) => byType[r.request_type] = (byType[r.request_type] || 0) + 1);
		return {
			total30,
			medianDays,
			byType
		};
	}, [requests]);
	const updateStatus = useMutation({
		mutationFn: async ({ id, status }) => {
			const { error } = await supabase.from("analysis_requests").update({ status }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-analysis-requests"] });
			window.dispatchEvent(new Event("admin-badges-refresh"));
		},
		onError: (e) => toast.error(e.message)
	});
	const deliver = useMutation({
		mutationFn: async ({ id, url, notes }) => {
			const { error } = await supabase.from("analysis_requests").update({
				status: "done",
				delivered_at: (/* @__PURE__ */ new Date()).toISOString(),
				delivered_url: url || null,
				admin_notes: notes || null
			}).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-analysis-requests"] });
			window.dispatchEvent(new Event("admin-badges-refresh"));
			toast.success("Demande marquée livrée");
		},
		onError: (e) => toast.error(e.message)
	});
	const del = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("analysis_requests").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-analysis-requests"] });
			window.dispatchEvent(new Event("admin-badges-refresh"));
			toast.success("Supprimée");
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Demandes d'analyse",
				description: "Formulaire public de l'article « Inventaire vivant » et de l'observatoire."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold text-primary",
							children: kpi.total30
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Demandes reçues sur 30 j"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold text-primary",
							children: kpi.medianDays === null ? "·" : `${Math.round(kpi.medianDays)} j`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Délai médian de livraison"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mb-2",
							children: "Répartition par type"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: Object.keys(TYPE_LABELS).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "outline",
								className: "text-[10px]",
								children: [
									TYPE_LABELS[t],
									" ",
									kpi.byType[t] || 0
								]
							}, t))
						})]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground mr-2",
						children: "Filtrer :"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: typeFilter === "all" ? "default" : "outline",
						onClick: () => setTypeFilter("all"),
						children: "Tous"
					}),
					Object.keys(TYPE_LABELS).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: typeFilter === t ? "default" : "outline",
						onClick: () => setTypeFilter(t),
						children: TYPE_LABELS[t]
					}, t))
				]
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-2 xl:grid-cols-4",
				children: [
					1,
					2,
					3,
					4
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 bg-muted animate-pulse rounded-lg" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-2 xl:grid-cols-4",
				children: STATUSES.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						className: "pb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-sm flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: col.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: byStatus[col.key].length
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex-1 space-y-2 min-h-[100px]",
						children: [byStatus[col.key].length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground italic",
							children: "Colonne vide pour le moment."
						}), byStatus[col.key].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestCard, {
							r,
							onPrev: col.prev ? () => updateStatus.mutate({
								id: r.id,
								status: col.prev
							}) : void 0,
							onNext: col.next ? () => updateStatus.mutate({
								id: r.id,
								status: col.next
							}) : void 0,
							onDeliver: col.key === "in_progress" ? (url, notes) => deliver.mutate({
								id: r.id,
								url,
								notes
							}) : void 0,
							onDelete: () => del.mutate(r.id)
						}, r.id))]
					})]
				}, col.key))
			})
		]
	});
}
function RequestCard({ r, onPrev, onNext, onDeliver, onDelete }) {
	const [url, setUrl] = (0, import_react.useState)(r.delivered_url || "");
	const [notes, setNotes] = (0, import_react.useState)(r.admin_notes || "");
	const [open, setOpen] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border bg-background p-3 text-sm space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					className: `text-[10px] border ${TYPE_COLORS[r.request_type]}`,
					variant: "outline",
					children: TYPE_LABELS[r.request_type] ?? "Autre"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] text-muted-foreground",
					children: formatDistanceToNow(new Date(r.created_at), {
						addSuffix: true,
						locale: fr
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-foreground line-clamp-2",
				children: r.subject
			}),
			r.details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground line-clamp-3",
				children: r.details
			}),
			r.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[11px] text-muted-foreground flex items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-3 w-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `mailto:${r.email}`,
					className: "hover:underline",
					children: r.email
				})]
			}),
			r.delivered_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: r.delivered_url,
				target: "_blank",
				rel: "noopener",
				className: "text-[11px] text-primary hover:underline flex items-center gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" }), " URL livrée"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 pt-1 border-t border-border",
				children: [
					onPrev && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						onClick: onPrev,
						title: "Étape précédente",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-3.5 w-3.5" })
					}),
					onDeliver && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
						open,
						onOpenChange: setOpen,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "default",
								className: "text-xs h-7",
								children: "Livrer"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Livrer cette demande" }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-medium mb-1 block",
									children: "URL publiée (facultatif)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: url,
									onChange: (e) => setUrl(e.target.value),
									placeholder: "https://guardiens.fr/…"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-medium mb-1 block",
									children: "Notes internes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									value: notes,
									onChange: (e) => setNotes(e.target.value),
									rows: 3
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setOpen(false),
								children: "Annuler"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => {
									onDeliver(url, notes);
									setOpen(false);
								},
								children: "Marquer livré"
							})] })
						] })]
					}),
					onNext && !onDeliver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						onClick: onNext,
						title: "Étape suivante",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
						trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							title: "Supprimer",
							"aria-label": "Supprimer la demande",
							className: "ml-auto text-muted-foreground hover:text-destructive",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
						}),
						title: "Supprimer cette demande ?",
						description: "La demande disparaît de la liste de façon définitive.",
						confirmLabel: "Supprimer",
						destructive: true,
						onConfirm: onDelete
					})
				]
			})
		]
	});
}
//#endregion
export { AdminAnalysisRequests as default };
