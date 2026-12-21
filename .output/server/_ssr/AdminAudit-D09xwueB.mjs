import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { g as adminLabel, i as AUDIT_ACTION_LABELS, v as auditEntityLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminAudit-D09xwueB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE_SIZE = 50;
var ACTION_LABELS = {
	force_verify_identity: "Vérification d'identité forcée",
	toggle_super_gardien: "Bascule Super Gardien",
	resend_signup_confirmation: "Email de confirmation renvoyé",
	reject_competence_label: "Compétence refusée",
	coordinate_backfill: "Backfill coordonnées",
	prodirectory_approved: "Fiche Pro annuaire approuvée",
	prodirectory_rejected: "Fiche Pro annuaire rejetée",
	pro_validate: "Validation Gardien Pro",
	force_complete_garde: "Garde forcée en « terminée »",
	content_unpublish: "Contenu dépublié",
	content_ai_regenerate: "Régénération IA de contenu",
	small_mission_delete: "Mission d'entraide supprimée",
	small_mission_hide: "Mission d'entraide masquée",
	small_mission_restore: "Mission d'entraide restaurée",
	small_mission_contact: "Posteur contacté (mission)",
	warn: "Avertissement (signalement)",
	hide: "Contenu masqué (signalement)",
	suspend: "Compte suspendu (signalement)",
	delete: "Contenu supprimé (signalement)"
};
var ACTION_OPTIONS = Array.from(/* @__PURE__ */ new Set([...Object.keys(ACTION_LABELS), ...Object.keys(AUDIT_ACTION_LABELS)])).sort((a, b) => actionLabel(a).localeCompare(actionLabel(b), "fr"));
var TARGET_OPTIONS = [
	"profile",
	"small_mission",
	"sit",
	"application",
	"review",
	"report",
	"conversation",
	"association",
	"contact_message",
	"guide",
	"breed",
	"pro_directory",
	"pro",
	"competence",
	"profiles_bulk"
];
var PERIOD_DAYS = {
	"7": 7,
	"30": 30,
	"90": 90,
	"all": null
};
function actionLabel(code) {
	return ACTION_LABELS[code] ?? adminLabel(code, AUDIT_ACTION_LABELS);
}
function targetHref(row) {
	if (!row.target_id) return null;
	switch (row.target_type) {
		case "profile": return `/gardiens/${row.target_id}`;
		case "small_mission": return `/petites-missions/${row.metadata?.slug ?? row.target_id}`;
		case "sit":
		case "garde": return `/admin/sits-management`;
		case "review": return `/admin/reviews`;
		case "report": return `/admin/reports`;
		default: return null;
	}
}
function metadataSummary(row) {
	if (row.note && row.note.trim()) return row.note.trim();
	if (!row.metadata) return "";
	for (const k of [
		"reason",
		"motif",
		"title",
		"subject",
		"response_count",
		"value",
		"status"
	]) {
		const v = row.metadata[k];
		if (v != null && String(v).trim()) return `${k}: ${String(v)}`;
	}
	const first = Object.entries(row.metadata)[0];
	return first ? `${first[0]}: ${String(first[1]).slice(0, 60)}` : "";
}
var AdminAudit = () => {
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [admins, setAdmins] = (0, import_react.useState)({});
	const [total, setTotal] = (0, import_react.useState)(0);
	const [page, setPage] = (0, import_react.useState)(0);
	const [actionFilter, setActionFilter] = (0, import_react.useState)("all");
	const [targetFilter, setTargetFilter] = (0, import_react.useState)("all");
	const [period, setPeriod] = (0, import_react.useState)("30");
	const [search, setSearch] = (0, import_react.useState)("");
	const [searchDebounced, setSearchDebounced] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => setSearchDebounced(search.trim().toLowerCase()), 300);
		return () => clearTimeout(t);
	}, [search]);
	(0, import_react.useEffect)(() => {
		setPage(0);
	}, [
		actionFilter,
		targetFilter,
		period,
		searchDebounced
	]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			setLoading(true);
			let query = supabase.from("admin_action_logs").select("id, admin_id, action, target_type, target_id, note, metadata, created_at", { count: "exact" }).order("created_at", { ascending: false });
			if (actionFilter !== "all") query = query.eq("action", actionFilter);
			if (targetFilter !== "all") query = query.eq("target_type", targetFilter);
			const days = PERIOD_DAYS[period];
			if (days) {
				const since = (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString();
				query = query.gte("created_at", since);
			}
			if (searchDebounced) {
				const { data: profileMatches } = await supabase.from("profiles").select("id, email").or(`first_name.ilike.%${searchDebounced}%,last_name.ilike.%${searchDebounced}%,email.ilike.%${searchDebounced}%`).limit(200);
				const ids = (profileMatches ?? []).map((p) => p.id);
				if (ids.length === 0) {
					if (!cancelled) {
						setRows([]);
						setTotal(0);
						setLoading(false);
					}
					return;
				}
				query = query.in("admin_id", ids);
			}
			const from = page * PAGE_SIZE;
			const to = from + PAGE_SIZE - 1;
			const { data, error, count } = await query.range(from, to);
			if (cancelled) return;
			if (error) {
				toast.error("Chargement impossible");
				console.error(error);
				setRows([]);
				setTotal(0);
				setLoading(false);
				return;
			}
			const list = data ?? [];
			setRows(list);
			setTotal(count ?? 0);
			const ids = Array.from(new Set(list.map((r) => r.admin_id).filter(Boolean)));
			if (ids.length > 0) {
				const missing = ids.filter((id) => !admins[id]);
				if (missing.length > 0) {
					const [{ data: profs }, { data: emails }] = await Promise.all([supabase.from("profiles").select("id, first_name, last_name, email").in("id", missing), supabase.rpc("get_user_emails_admin", { p_user_ids: missing })]);
					if (!cancelled) {
						const emailMap = {};
						for (const e of emails ?? []) emailMap[e.user_id ?? e.id] = e.email;
						const next = { ...admins };
						for (const p of profs ?? []) next[p.id] = {
							id: p.id,
							first_name: p.first_name,
							last_name: p.last_name,
							email: emailMap[p.id] ?? p.email ?? null
						};
						for (const id of missing) if (!next[id]) next[id] = {
							id,
							first_name: null,
							last_name: null,
							email: emailMap[id] ?? null
						};
						setAdmins(next);
					}
				}
			}
			setLoading(false);
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [
		actionFilter,
		targetFilter,
		period,
		searchDebounced,
		page
	]);
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const adminLabel = (id) => {
		const a = admins[id];
		if (!a) return id.slice(0, 8) + "…";
		return [a.first_name, a.last_name].filter(Boolean).join(" ").trim() || a.email || id.slice(0, 8) + "…";
	};
	const adminEmail = (id) => admins[id]?.email ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Journal d'audit",
				description: "Historique des actions administratives, les plus récentes en premier."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground mb-1 block",
						children: "Action"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: actionFilter,
						onValueChange: setActionFilter,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Toutes les actions"
						}), ACTION_OPTIONS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: a,
							children: actionLabel(a)
						}, a))] })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground mb-1 block",
						children: "Type de cible"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: targetFilter,
						onValueChange: setTargetFilter,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Toutes les cibles"
						}), TARGET_OPTIONS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: t,
							children: auditEntityLabel(t)
						}, t))] })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground mb-1 block",
						children: "Période"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: period,
						onValueChange: setPeriod,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "7",
								children: "7 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "30",
								children: "30 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "90",
								children: "90 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tout"
							})
						] })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs text-muted-foreground mb-1 block",
						children: "Admin (nom ou email)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Rechercher…",
							className: "pl-9"
						})]
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-border bg-card overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-40",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Admin" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Cible" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Note / metadata" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-24 text-right",
						children: "Lien"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? Array.from({ length: 8 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-6 w-full" })
				}) }, i)) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center py-10 text-muted-foreground",
					children: "Aucune action enregistrée avec ces filtres."
				}) }) : rows.map((r) => {
					const href = targetHref(r);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs text-muted-foreground whitespace-nowrap",
							children: new Date(r.created_at).toLocaleString("fr-FR")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium",
							children: adminLabel(r.admin_id)
						}), adminEmail(r.admin_id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs text-muted-foreground",
							children: adminEmail(r.admin_id)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm",
							children: actionLabel(r.action)
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: auditEntityLabel(r.target_type)
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "max-w-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground truncate",
								title: metadataSummary(r),
								children: metadataSummary(r) || "·"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: href,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
								})
							}) : null
						})
					] }, r.id);
				}) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: total > 0 ? `${page * PAGE_SIZE + 1} à ${Math.min((page + 1) * PAGE_SIZE, total)} sur ${total}` : "0 résultat" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => setPage((p) => Math.max(0, p - 1)),
							disabled: page === 0 || loading,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4 mr-1" }), "Précédent"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							page + 1,
							" / ",
							totalPages
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => setPage((p) => p + 1 < totalPages ? p + 1 : p),
							disabled: page + 1 >= totalPages || loading,
							children: ["Suivant", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 ml-1" })]
						})
					]
				})]
			})
		]
	});
};
//#endregion
export { AdminAudit as default };
