import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Pencil } from "../_libs/lucide-react122.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSkills-VWSGswYR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Lot A10 : message d'erreur à l'ajout d'une compétence au référentiel. */
function competenceInsertError(error, label) {
	if (error?.code === "23505") return `« ${label} » existe déjà dans le référentiel.`;
	return `Impossible d'ajouter « ${label} », réessayez.`;
}
var CATEGORY_LABELS = {
	jardin: "Jardin",
	animaux: "Animaux",
	competences: "Compétences",
	competences_savoirs: "Compétences & Savoirs",
	coups_de_main: "Coups de main"
};
var AdminSkills = () => {
	const { toast } = useToast();
	const [skills, setSkills] = (0, import_react.useState)([]);
	const [competences, setCompetences] = (0, import_react.useState)([]);
	const [filter, setFilter] = (0, import_react.useState)("pending");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [editLabel, setEditLabel] = (0, import_react.useState)("");
	const [counts, setCounts] = (0, import_react.useState)({
		pending: 0,
		approved: 0,
		rejected: 0,
		members: 0
	});
	const [staleCount, setStaleCount] = (0, import_react.useState)(0);
	const [skillsError, setSkillsError] = (0, import_react.useState)(false);
	const [competencesError, setCompetencesError] = (0, import_react.useState)(false);
	const [newCompLabel, setNewCompLabel] = (0, import_react.useState)("");
	const [newCompCategorie, setNewCompCategorie] = (0, import_react.useState)("jardin");
	const [pendingCompetences, setPendingCompetences] = (0, import_react.useState)([]);
	const [rejectModal, setRejectModal] = (0, import_react.useState)({
		open: false,
		label: "",
		count: 0
	});
	const [rejecting, setRejecting] = (0, import_react.useState)(false);
	const fetchSkills = (0, import_react.useCallback)(async () => {
		setLoading(true);
		let query = supabase.from("skills_library").select("*").order("usage_count", { ascending: false });
		if (filter !== "all") query = query.eq("status", filter);
		const { data, error: listError } = await query;
		if (listError) {
			reportAdminReadError("Compétences libres : liste", listError);
			setSkillsError(true);
			setSkills([]);
			setLoading(false);
			return;
		}
		setSkills(data || []);
		const [pendingRes, approvedRes, rejectedRes, staleRes] = await Promise.all([
			supabase.from("skills_library").select("id", {
				count: "exact",
				head: true
			}).eq("status", "pending"),
			supabase.from("skills_library").select("id", {
				count: "exact",
				head: true
			}).eq("status", "approved"),
			supabase.from("skills_library").select("id", {
				count: "exact",
				head: true
			}).eq("status", "rejected"),
			supabase.from("skills_library").select("id", {
				count: "exact",
				head: true
			}).eq("status", "pending").lt("created_at", (/* @__PURE__ */ new Date(Date.now() - 1728e5)).toISOString())
		]);
		const memberRes = await supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		}).neq("custom_skills", "[]");
		const countFailed = [
			pendingRes,
			approvedRes,
			rejectedRes,
			staleRes,
			memberRes
		].find((r) => r.error);
		if (countFailed) {
			reportAdminReadError("Compétences libres : compteurs", countFailed.error);
			setSkillsError(true);
			setLoading(false);
			return;
		}
		setSkillsError(false);
		setCounts({
			pending: pendingRes.count || 0,
			approved: approvedRes.count || 0,
			rejected: rejectedRes.count || 0,
			members: memberRes.count || 0
		});
		setStaleCount(staleRes.count || 0);
		setLoading(false);
	}, [filter]);
	const fetchCompetences = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.from("competences_validees").select("*").order("usage_count", { ascending: false });
		if (error) {
			reportAdminReadError("Compétences : référentiel", error);
			setCompetencesError(true);
			setCompetences([]);
			return;
		}
		setCompetencesError(false);
		setCompetences(data || []);
	}, []);
	const [pendingLoaded, setPendingLoaded] = (0, import_react.useState)(false);
	const [pendingError, setPendingError] = (0, import_react.useState)(false);
	const fetchPendingCompetences = (0, import_react.useCallback)(async () => {
		const { data, error } = await supabase.rpc("admin_a10_pending_competences");
		if (error) {
			setPendingError(true);
			reportAdminReadError("Compétences en attente", error);
		} else {
			setPendingError(false);
			setPendingCompetences((data ?? []).map((r) => ({
				label: r.label,
				count: Number(r.usage_count) || 0,
				sources: []
			})));
		}
		setPendingLoaded(true);
	}, []);
	const [tab, setTab] = (0, import_react.useState)("competences");
	const [tabChosen, setTabChosen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (tabChosen || !pendingLoaded || loading) return;
		if (pendingCompetences.length > 0) setTab("pending");
		else if (counts.pending > 0) setTab("legacy");
		setTabChosen(true);
	}, [
		tabChosen,
		pendingLoaded,
		loading,
		pendingCompetences.length,
		counts.pending
	]);
	(0, import_react.useEffect)(() => {
		fetchSkills();
	}, [fetchSkills]);
	(0, import_react.useEffect)(() => {
		fetchCompetences();
		fetchPendingCompetences();
	}, [fetchCompetences, fetchPendingCompetences]);
	const handleApprove = async (skill, newLabel) => {
		const { error } = await supabase.rpc("admin_update_skill_status", {
			p_skill_id: skill.id,
			p_new_status: "approved",
			p_new_label: newLabel || null
		});
		if (error) {
			toast({ description: "Erreur lors de l'approbation." });
			return;
		}
		setEditingId(null);
		toast({ description: `Compétence "${newLabel || skill.label}" approuvée.` });
		fetchSkills();
		refreshAdminBadges();
	};
	const handleReject = async (skill) => {
		const { error } = await supabase.rpc("admin_update_skill_status", {
			p_skill_id: skill.id,
			p_new_status: "rejected",
			p_new_label: null
		});
		if (error) {
			toast({ description: "Erreur lors du refus." });
			return;
		}
		toast({ description: `Compétence "${skill.label}" refusée.` });
		fetchSkills();
		refreshAdminBadges();
	};
	const handleValidateCompetence = async (label) => {
		const { error } = await supabase.from("competences_validees").insert({
			label,
			categorie: "competences_savoirs"
		});
		if (error) {
			toast({
				variant: "destructive",
				description: competenceInsertError(error, label)
			});
			return;
		}
		toast({ description: `"${label}" ajoutée au référentiel.` });
		fetchCompetences();
		fetchPendingCompetences();
		refreshAdminBadges();
	};
	const confirmRejectCompetence = async () => {
		const label = rejectModal.label;
		if (!label) return;
		setRejecting(true);
		const { data, error } = await supabase.rpc("admin_reject_competence_label", { p_label: label });
		if (error) {
			toast({ description: "Erreur lors du refus." });
			setRejecting(false);
			return;
		}
		const affected = data ?? 0;
		const { data: userData } = await supabase.auth.getUser();
		const adminId = userData.user?.id;
		if (adminId) await supabase.from("admin_action_logs").insert({
			admin_id: adminId,
			action: "reject_competence_label",
			target_type: "competence",
			target_id: null,
			metadata: {
				label,
				affected_profiles: affected,
				submissions: rejectModal.count
			}
		});
		toast({ description: `"${label}" refusée et retirée de ${affected} profil(s).` });
		setRejecting(false);
		setRejectModal({
			open: false,
			label: "",
			count: 0
		});
		fetchPendingCompetences();
		refreshAdminBadges();
	};
	const handleAddCompetence = async () => {
		if (!newCompLabel.trim()) return;
		const { error } = await supabase.from("competences_validees").insert({
			label: newCompLabel.trim(),
			categorie: newCompCategorie
		});
		if (error) {
			toast({
				variant: "destructive",
				description: competenceInsertError(error, newCompLabel.trim())
			});
			return;
		}
		setNewCompLabel("");
		toast({ description: `"${newCompLabel.trim()}" ajoutée.` });
		fetchCompetences();
	};
	const isStale = (createdAt) => {
		return new Date(createdAt) < /* @__PURE__ */ new Date(Date.now() - 1728e5);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Compétences",
				description: "Référentiel des compétences et libellés proposés par les membres."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: tab,
				onValueChange: (v) => {
					setTab(v);
					setTabChosen(true);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "competences",
							children: [
								"Référentiel (",
								competencesError ? UNAVAILABLE_LABEL : competences.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "pending",
							children: [
								"En attente (",
								pendingError ? UNAVAILABLE_LABEL : pendingCompetences.length,
								")"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "legacy",
							children: [
								"Compétences libres (",
								skillsError ? UNAVAILABLE_LABEL : counts.pending,
								")"
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "competences",
						className: "space-y-4 mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 items-end",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-xs text-muted-foreground",
											children: "Nouvelle compétence"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											value: newCompLabel,
											onChange: (e) => setNewCompLabel(e.target.value),
											placeholder: "Ex : Toilettage canin"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-xs text-muted-foreground",
										children: "Catégorie"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: newCompCategorie,
										onChange: (e) => setNewCompCategorie(e.target.value),
										className: "flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "jardin",
												children: "Jardin"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "animaux",
												children: "Animaux"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "competences_savoirs",
												children: "Compétences & Savoirs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "coups_de_main",
												children: "Coups de main"
											})
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										onClick: handleAddCompetence,
										disabled: !newCompLabel.trim(),
										size: "sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), " Ajouter"]
									})
								]
							}),
							competencesError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
								detail: "Le référentiel n'a pas pu être lu.",
								onRetry: () => void fetchCompetences()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-muted/50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Libellé"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Catégorie"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-center px-4 py-3 font-medium",
												children: "Utilisations"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-border",
										children: competences.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-4 py-3",
												children: c.label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-4 py-3",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5",
													children: CATEGORY_LABELS[c.categorie] || adminLabel(c.categorie)
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
												className: "px-4 py-3 text-center",
												children: c.usage_count
											})
										] }, c.id))
									})]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "pending",
						className: "space-y-4 mt-4",
						children: pendingCompetences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground text-sm py-8 text-center",
							children: pendingError ? "Liste indisponible, la lecture a échoué." : "Aucune compétence en attente de validation."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto rounded-xl border border-border",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-muted/50",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-left px-4 py-3 font-medium",
											children: "Libellé proposé"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-center px-4 py-3 font-medium",
											children: "Soumissions"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "text-right px-4 py-3 font-medium",
											children: "Actions"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
									className: "divide-y divide-border",
									children: pendingCompetences.map((pc) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 font-medium",
											children: pc.label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-4 py-3 text-center",
											children: [pc.count, "×"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 justify-end",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-8 px-2 text-primary",
													onClick: () => handleValidateCompetence(pc.label),
													title: "Valider et ajouter au référentiel",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "h-8 px-2 text-destructive",
													onClick: () => setRejectModal({
														open: true,
														label: pc.label,
														count: pc.count
													}),
													disabled: rejecting && rejectModal.label === pc.label,
													title: "Refuser et retirer des profils",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
												})]
											})
										})
									] }, pc.label))
								})]
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "legacy",
						className: "space-y-4 mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: skillsError ? UNAVAILABLE_LABEL : `${counts.pending} en attente · ${counts.approved} approuvées · ${counts.members || 0} membres concernés`
							}),
							staleCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 rounded-xl border border-warning/20 bg-warning-soft p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-warning shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-warning-foreground font-medium",
									children: [staleCount, " compétence(s) en attente depuis plus de 48h."]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2 flex-wrap",
								children: [
									"pending",
									"approved",
									"rejected",
									"all"
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setFilter(s),
									className: `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filter === s ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"}`,
									children: [
										s === "pending" && `En attente (${counts.pending})`,
										s === "approved" && "Approuvées",
										s === "rejected" && "Refusées",
										s === "all" && "Toutes"
									]
								}, s))
							}),
							loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground text-sm py-8 text-center",
								children: "Chargement..."
							}) : skillsError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
								detail: "Les compétences libres n'ont pas pu être lues.",
								onRetry: () => void fetchSkills()
							}) : skills.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground text-sm py-8 text-center",
								children: "Aucune compétence dans ce filtre."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto rounded-xl border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
										className: "bg-muted/50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Libellé proposé"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Normalisé"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Catégorie"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Journal IA"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-center px-4 py-3 font-medium",
												children: "Utilisations"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-left px-4 py-3 font-medium",
												children: "Date"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "text-right px-4 py-3 font-medium",
												children: "Actions"
											})
										] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-border",
										children: skills.map((skill) => {
											const verdictMeta = (() => {
												switch (skill.ai_verdict) {
													case "inappropriate": return {
														label: "Inapproprié",
														cls: "bg-destructive/10 text-destructive"
													};
													case "duplicate": return {
														label: "Doublon",
														cls: "bg-warning/15 text-warning-foreground"
													};
													case "to_review": return {
														label: "À examiner",
														cls: "bg-info/10 text-info-foreground"
													};
													default: return null;
												}
											})();
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: skill.status === "pending" && isStale(skill.created_at) ? "bg-warning-soft/40" : "",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3",
														children: skill.label
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-muted-foreground",
														children: skill.normalized_label
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3",
														children: skill.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5",
															children: CATEGORY_LABELS[skill.category] || adminLabel(skill.category)
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: ","
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 align-top",
														children: verdictMeta ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-col gap-1 max-w-xs",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: `inline-flex w-fit text-xs rounded-full px-2 py-0.5 font-medium ${verdictMeta.cls}`,
																	children: verdictMeta.label
																}),
																skill.ai_suggested_label && skill.ai_suggested_label !== skill.label && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-xs text-muted-foreground",
																	children: ["Suggestion : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: skill.ai_suggested_label })]
																}),
																skill.ai_duplicate_of_label && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-xs text-muted-foreground",
																	children: ["Doublon de : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: skill.ai_duplicate_of_label })]
																}),
																skill.ai_reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "text-xs text-muted-foreground italic line-clamp-2",
																	title: skill.ai_reason,
																	children: skill.ai_reason
																}),
																skill.ai_checked_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "text-[10px] text-muted-foreground",
																	children: ["Analysé le ", format(new Date(skill.ai_checked_at), "dd MMM HH:mm", { locale: fr })]
																})
															]
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-xs text-muted-foreground",
															children: "Non analysé"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-center",
														children: skill.usage_count
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3 text-muted-foreground text-xs",
														children: format(new Date(skill.created_at), "dd MMM yyyy", { locale: fr })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "px-4 py-3",
														children: skill.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex items-center gap-1 justify-end",
															children: editingId === skill.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																	value: editLabel,
																	onChange: (e) => setEditLabel(e.target.value),
																	className: "h-8 w-40 text-xs"
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "sm",
																	variant: "ghost",
																	className: "h-8 px-2 text-primary",
																	onClick: () => handleApprove(skill, editLabel),
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "sm",
																	variant: "ghost",
																	className: "h-8 px-2",
																	onClick: () => setEditingId(null),
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
																})
															] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "sm",
																	variant: "ghost",
																	className: "h-8 px-2 text-primary",
																	onClick: () => handleApprove(skill),
																	title: "Approuver",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																	size: "sm",
																	variant: "ghost",
																	className: "h-8 px-2",
																	onClick: () => {
																		setEditingId(skill.id);
																		setEditLabel(skill.label);
																	},
																	title: "Modifier + Approuver",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
																	trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		size: "sm",
																		variant: "ghost",
																		className: "h-8 px-2 text-destructive",
																		title: "Refuser",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
																	}),
																	title: "Refuser cette compétence ?",
																	description: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																		"« ",
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: skill.label }),
																		" » sera marquée comme refusée et ne sera plus proposée aux gardiens."
																	] }),
																	confirmLabel: "Refuser",
																	destructive: true,
																	onConfirm: () => handleReject(skill)
																})
															] })
														}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `text-xs font-medium ${skill.status === "approved" ? "text-success" : "text-destructive"}`,
															children: skill.status === "approved" ? "Approuvée" : "Refusée"
														})
													})
												]
											}, skill.id);
										})
									})]
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: rejectModal.open,
				onOpenChange: (v) => {
					if (!v && !rejecting) setRejectModal({
						open: false,
						label: "",
						count: 0
					});
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
					"Refuser la compétence « ",
					rejectModal.label,
					" » ?"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Cette compétence sera ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "retirée de TOUS les profils" }),
					" qui la portent actuellement (",
					rejectModal.count,
					" soumission",
					rejectModal.count > 1 ? "s" : "",
					"). Cette action est irréversible et sera tracée dans le journal d'audit."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: rejecting,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					disabled: rejecting,
					onClick: (e) => {
						e.preventDefault();
						confirmRejectCompetence();
					},
					children: rejecting ? "Suppression…" : "Confirmer le refus"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminSkills as default };
