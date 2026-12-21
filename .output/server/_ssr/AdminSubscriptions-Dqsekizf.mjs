import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as CreditCard } from "../_libs/lucide-react51.mjs";
import { t as Crown } from "../_libs/lucide-react53.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as ShieldX } from "../_libs/lucide-react140.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { t as differenceInDays } from "../_libs/date-fns16.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSubscriptions-Dqsekizf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var planLabels = {
	founder_free: {
		label: "Fondateur",
		color: "bg-warning-soft text-warning-foreground dark:bg-warning/30 dark:text-warning"
	},
	annual_sitter: {
		label: "Gardien",
		color: "bg-primary/10 text-primary"
	},
	free_launch: {
		label: "Lancement gratuit",
		color: "bg-success-soft text-success"
	},
	owner_free: {
		label: "Propriétaire (accès libre)",
		color: "bg-muted text-muted-foreground"
	}
};
/**
* Lot ADM9 : les gestes d'écriture (prolonger, attribuer ou retirer le badge
* Fondateur, rétrograder) écrivent depuis le navigateur sans journal ; ils
* restent désactivés tant que PRICING_IS_ACTIVE vaut false.
*/
var SUBSCRIPTION_WRITES_ENABLED = false;
var SUBSCRIPTION_FREE_NOTICE = "Guardiens est gratuit : rien à modifier ici.";
var AdminSubscriptions = () => {
	const navigate = useNavigate$1();
	const [subscriptions, setSubscriptions] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filterPlan, setFilterPlan] = (0, import_react.useState)("all");
	const [filterExpiring, setFilterExpiring] = (0, import_react.useState)(false);
	const [metrics, setMetrics] = (0, import_react.useState)({
		active: 0,
		founders: 0,
		expiredMonth: 0
	});
	const [actionModal, setActionModal] = (0, import_react.useState)({
		open: false,
		sub: null,
		action: "",
		duration: "1",
		motif: ""
	});
	const fetchSubscriptions = (0, import_react.useCallback)(async () => {
		setLoading(true);
		let query = supabase.from("subscriptions").select("*").order("expires_at", { ascending: true });
		if (filterPlan !== "all") query = query.eq("plan", filterPlan);
		const { data, error } = await query;
		if (error) {
			toast.error("Erreur de chargement");
			setLoading(false);
			return;
		}
		const allData = data || [];
		const userIds = [...new Set(allData.map((s) => s.user_id))];
		const profileMap = {};
		if (userIds.length > 0) {
			const { data: profiles } = await supabase.from("profiles").select("id, first_name, last_name, avatar_url, role, is_founder").in("id", userIds);
			(profiles || []).forEach((p) => {
				profileMap[p.id] = p;
			});
		}
		const emailMap = {};
		if (userIds.length > 0) {
			const { data: emails } = await supabase.rpc("get_user_emails_admin", { p_user_ids: userIds });
			(emails || []).forEach((e) => {
				if (e?.id && e?.email) emailMap[e.id] = e.email;
			});
		}
		let subs = allData.map((s) => ({
			...s,
			profile: profileMap[s.user_id] || null,
			email: emailMap[s.user_id] || null
		}));
		if (filterExpiring) {
			const in30days = new Date(Date.now() + 2592e6);
			subs = subs.filter((s) => s.status === "active" && s.expires_at && new Date(s.expires_at) <= in30days);
		}
		setSubscriptions(subs);
		const { count: founderCount } = await supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		}).eq("is_founder", true);
		const monthAgo = /* @__PURE__ */ new Date(Date.now() - 2592e6);
		setMetrics({
			active: allData.filter((s) => s.status === "active").length,
			founders: founderCount ?? 0,
			expiredMonth: allData.filter((s) => s.status === "expired" && s.expires_at && new Date(s.expires_at) >= monthAgo).length
		});
		setLoading(false);
	}, [filterPlan, filterExpiring]);
	(0, import_react.useEffect)(() => {
		fetchSubscriptions();
	}, [fetchSubscriptions]);
	const [unsubscribedProfiles, setUnsubscribedProfiles] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		supabase.from("profiles").select("id, first_name, last_name, avatar_url, role, is_founder").eq("is_founder", true).then(({ data }) => {
			setUnsubscribedProfiles(data || []);
		});
	}, []);
	const handleAction = async () => {
		const { sub, action, duration, motif } = actionModal;
		if (!sub) return;
	};
	const filtered = subscriptions.filter((s) => {
		if (!search) return true;
		const q = search.toLowerCase();
		return s.profile?.first_name?.toLowerCase().includes(q) || s.profile?.last_name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q);
	});
	const expiringCount = subscriptions.filter((s) => s.status === "active" && s.expires_at && differenceInDays(new Date(s.expires_at), /* @__PURE__ */ new Date()) <= 30 && differenceInDays(new Date(s.expires_at), /* @__PURE__ */ new Date()) >= 0).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Abonnements",
				description: "Abonnements gardien et statut fondateur."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 md:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-primary/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-5 w-5 text-primary" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: metrics.active
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Abonnés actifs"
						})] })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-warning-soft dark:bg-warning/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-5 w-5 text-warning dark:text-warning" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: metrics.founders
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Fondateurs actifs"
						})] })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-destructive" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: metrics.expiredMonth
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Expirés ce mois"
						})] })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-success-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, { className: "h-5 w-5 text-success" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: "Gratuit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Guardiens est gratuit"
						})] })]
					}) })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				"data-testid": "subscriptions-free-notice",
				className: "text-sm text-muted-foreground",
				children: "Guardiens est gratuit : rien à modifier ici."
			}),
			expiringCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-warning-border bg-warning-soft dark:bg-warning/10 dark:border-warning",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-3 flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 text-warning shrink-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm flex-1",
							children: [
								expiringCount,
								" abonnement",
								expiringCount > 1 ? "s" : "",
								" expire",
								expiringCount > 1 ? "nt" : "",
								" dans les 30 prochains jours"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setFilterExpiring(true),
							children: "Voir"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Rechercher nom ou email…",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "pl-9"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterPlan,
						onValueChange: (v) => {
							setFilterPlan(v);
							setFilterExpiring(false);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[180px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Tous les plans"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "founder_free",
								children: "Fondateur"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "annual_sitter",
								children: "Gardien"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "free_launch",
								children: "Lancement gratuit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "owner_free",
								children: "Propriétaire (accès libre)"
							})
						] })]
					}),
					filterExpiring && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => setFilterExpiring(false),
						children: "× Retirer filtre expiration"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Membre" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Rôle" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date début" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expiration" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Fondateur" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Actions"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 9,
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 9,
					className: "text-center py-8 text-muted-foreground",
					children: "Aucun abonnement trouvé"
				}) }) : filtered.map((sub) => {
					const plan = planLabels[sub.plan] || {
						label: sub.plan,
						color: "bg-muted text-muted-foreground"
					};
					const isExpiringSoon = sub.status === "active" && sub.expires_at && differenceInDays(new Date(sub.expires_at), /* @__PURE__ */ new Date()) <= 30 && differenceInDays(new Date(sub.expires_at), /* @__PURE__ */ new Date()) >= 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: isExpiringSoon ? "bg-warning-soft/50 dark:bg-warning/5" : "",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [sub.profile?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarImageUrl(sub.profile.avatar_url, 24),
									className: "w-6 h-6 rounded-full object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-medium text-sm",
									children: [
										sub.profile?.first_name,
										" ",
										sub.profile?.last_name
									]
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs text-muted-foreground",
								children: sub.email || "-"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs capitalize",
								children: sub.profile?.role
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${plan.color}`,
								children: plan.label
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-xs text-muted-foreground",
								children: sub.started_at ? format(new Date(sub.started_at), "d MMM yyyy", { locale: fr }) : "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "text-xs text-muted-foreground",
								children: [sub.expires_at ? format(new Date(sub.expires_at), "d MMM yyyy", { locale: fr }) : "Illimité", isExpiringSoon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 rounded-full bg-warning/15 px-1.5 text-[10px] font-medium text-warning",
									children: "Bientôt échu"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: sub.status === "active" ? "default" : sub.status === "expired" ? "destructive" : "outline",
								children: sub.status === "active" ? "Actif" : sub.status === "expired" ? "Expiré" : "Annulé"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: sub.profile?.is_founder ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "h-4 w-4 text-warning" }) : "·" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-end gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: "Voir profil",
											onClick: () => navigate(`/gardiens/${sub.user_id}`),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: SUBSCRIPTION_FREE_NOTICE,
											disabled: true,
											onClick: () => setActionModal({
												open: true,
												sub,
												action: "extend",
												duration: "1",
												motif: ""
											}),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" })
										}),
										sub.profile?.is_founder ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: SUBSCRIPTION_FREE_NOTICE,
											disabled: true,
											onClick: () => setActionModal({
												open: true,
												sub,
												action: "revoke_founder",
												duration: "",
												motif: ""
											}),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-4 w-4 text-destructive" })
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											title: SUBSCRIPTION_FREE_NOTICE,
											disabled: true,
											onClick: () => setActionModal({
												open: true,
												sub,
												action: "grant_founder",
												duration: "",
												motif: ""
											}),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-warning" })
										})
									]
								})
							})
						]
					}, sub.id);
				}) })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: actionModal.open,
				onOpenChange: (o) => !o && setActionModal({
					open: false,
					sub: null,
					action: "",
					duration: "1",
					motif: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
						actionModal.action === "extend" && "Prolonger l'abonnement",
						actionModal.action === "grant_founder" && "Attribuer le badge Fondateur",
						actionModal.action === "revoke_founder" && "Révoquer le badge Fondateur",
						actionModal.action === "downgrade" && "Rétrograder en gratuit"
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							actionModal.action === "extend" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: actionModal.duration,
								onValueChange: (v) => setActionModal((s) => ({
									...s,
									duration: v
								})),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "1",
										children: "1 mois"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "3",
										children: "3 mois"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "6",
										children: "6 mois"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "12",
										children: "1 an"
									})
								] })]
							}),
							actionModal.action === "revoke_founder" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le badge Fondateur sera retiré de ce profil. Cette action est réversible." }),
							actionModal.action === "grant_founder" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le badge Fondateur sera ajouté au profil de cet utilisateur." })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setActionModal({
							open: false,
							sub: null,
							action: "",
							duration: "1",
							motif: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleAction,
						disabled: true,
						variant: actionModal.action === "revoke_founder" ? "destructive" : "default",
						children: "Confirmer"
					})] })
				] })
			})
		]
	});
};
//#endregion
export { SUBSCRIPTION_FREE_NOTICE, SUBSCRIPTION_WRITES_ENABLED, AdminSubscriptions as default };
