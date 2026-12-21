import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as useMutation } from "../_libs/tanstack__react-query3.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as GripVertical } from "../_libs/lucide-react75.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminFAQ-CQVIu_aH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	{
		value: "general",
		label: "Questions générales"
	},
	{
		value: "owner",
		label: "Pour les propriétaires"
	},
	{
		value: "sitter",
		label: "Pour les gardiens"
	},
	{
		value: "security",
		label: "Sécurité & confiance"
	},
	{
		value: "pricing",
		label: "Tarifs & abonnements"
	}
];
var AdminFAQ = () => {
	const queryClient = useQueryClient();
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [editId, setEditId] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)({
		question: "",
		answer: "",
		category: "general",
		sort_order: 0
	});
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
	const { data: entries = [], isLoading } = useQuery({
		queryKey: ["admin-faq"],
		queryFn: async () => {
			const { data, error } = await supabase.from("faq_entries").select("*").order("category").order("sort_order", { ascending: true });
			if (error) throw error;
			return data || [];
		}
	});
	const upsertMutation = useMutation({
		mutationFn: async () => {
			if (editId) {
				const { error } = await supabase.from("faq_entries").update(form).eq("id", editId);
				if (error) throw error;
			} else {
				const { error } = await supabase.from("faq_entries").insert(form);
				if (error) throw error;
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-faq"] });
			toast.success(editId ? "Question mise à jour" : "Question ajoutée");
			resetForm();
		},
		onError: () => toast.error("Erreur lors de la sauvegarde")
	});
	const deleteMutation = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("faq_entries").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["admin-faq"] });
			toast.success("Question supprimée");
		}
	});
	const toggleMutation = useMutation({
		mutationFn: async ({ id, published }) => {
			const { error } = await supabase.from("faq_entries").update({ published }).eq("id", id);
			if (error) throw error;
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-faq"] })
	});
	const resetForm = () => {
		setForm({
			question: "",
			answer: "",
			category: "general",
			sort_order: 0
		});
		setEditId(null);
		setShowForm(false);
	};
	const startEdit = (entry) => {
		setForm({
			question: entry.question,
			answer: entry.answer,
			category: entry.category,
			sort_order: entry.sort_order
		});
		setEditId(entry.id);
		setShowForm(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "FAQ",
				description: `${entries.length} questions · extraits enrichis Schema.org`,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => {
						resetForm();
						setShowForm(true);
					},
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Ajouter"]
				})
			}),
			showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: editId ? "Modifier" : "Nouvelle question"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Question",
						value: form.question,
						onChange: (e) => setForm({
							...form,
							question: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						placeholder: "Réponse",
						rows: 4,
						value: form.answer,
						onChange: (e) => setForm({
							...form,
							answer: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: form.category,
							onValueChange: (v) => setForm({
								...form,
								category: v
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-[200px]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: c.value,
								children: c.label
							}, c.value)) })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							placeholder: "Ordre",
							className: "w-24",
							value: form.sort_order,
							onChange: (e) => setForm({
								...form,
								sort_order: parseInt(e.target.value) || 0
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => upsertMutation.mutate(),
							disabled: !form.question || !form.answer,
							className: "gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }),
								" ",
								editId ? "Mettre à jour" : "Ajouter"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: resetForm,
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), " Annuler"]
						})]
					})
				]
			})] }),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 bg-muted animate-pulse rounded-lg" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: entries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 p-4 bg-card border border-border rounded-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "h-4 w-4 text-muted-foreground shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm text-foreground truncate",
								children: entry.question
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									CATEGORIES.find((c) => c.value === entry.category)?.label,
									" • Ordre: ",
									entry.sort_order
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: entry.published,
							disabled: toggleMutation.isPending,
							onCheckedChange: (checked) => {
								if (!checked) setPendingUnpublish(entry);
								else toggleMutation.mutate({
									id: entry.id,
									published: true
								});
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => startEdit(entry),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								"aria-label": "Supprimer cette entrée FAQ",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Supprimer cette entrée FAQ ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Cette action est définitive. La question et sa réponse seront retirées du site public." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
							onClick: () => deleteMutation.mutate(entry.id),
							className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
							children: "Supprimer"
						})] })] })] })
					]
				}, entry.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingUnpublish,
				onOpenChange: (o) => !o && setPendingUnpublish(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dépublier cette question ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "Cette question, potentiellement indexée par Google, sera retirée du site public." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const e = pendingUnpublish;
						if (!e) return;
						setPendingUnpublish(null);
						await toggleMutation.mutateAsync({
							id: e.id,
							published: false
						});
						await logAdminAction({
							action: "content_unpublish",
							target_type: "faq",
							target_id: e.id,
							metadata: { title: e.question }
						});
					},
					children: "Dépublier"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminFAQ as default };
