import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Briefcase } from "../_libs/lucide-react18.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-Bj_w_qst.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as logAdminAction } from "./adminJournal-BjyfBT48.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminExperienceVerification-Doi7id21.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminExperienceVerification = () => {
	const [experiences, setExperiences] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [listError, setListError] = (0, import_react.useState)(false);
	const [countsError, setCountsError] = (0, import_react.useState)(false);
	const [activeTab, setActiveTab] = (0, import_react.useState)("pending");
	const [counts, setCounts] = (0, import_react.useState)({
		pending: 0,
		verified: 0,
		rejected: 0
	});
	const [rejectModal, setRejectModal] = (0, import_react.useState)({
		open: false,
		id: "",
		reason: "",
		customReason: ""
	});
	const [complementModal, setComplementModal] = (0, import_react.useState)({
		open: false,
		id: "",
		userId: "",
		message: ""
	});
	const [zoomedImg, setZoomedImg] = (0, import_react.useState)(null);
	const [signedUrls, setSignedUrls] = (0, import_react.useState)({});
	const hydrateSignedUrls = async (paths) => {
		if (paths.length === 0) return;
		const newUrls = {};
		await Promise.all(paths.map(async (path) => {
			if (signedUrls[path]) return;
			const { data } = await supabase.storage.from("experience-screenshots").createSignedUrl(path, 3600);
			if (data?.signedUrl) newUrls[path] = data.signedUrl;
		}));
		if (Object.keys(newUrls).length > 0) setSignedUrls((prev) => ({
			...prev,
			...newUrls
		}));
	};
	const fetchCounts = (0, import_react.useCallback)(async () => {
		const [p, v, r] = await Promise.all([
			supabase.from("external_experiences").select("id", {
				count: "exact",
				head: true
			}).eq("verification_status", "pending"),
			supabase.from("external_experiences").select("id", {
				count: "exact",
				head: true
			}).eq("verification_status", "verified"),
			supabase.from("external_experiences").select("id", {
				count: "exact",
				head: true
			}).eq("verification_status", "rejected")
		]);
		const failed = [
			p,
			v,
			r
		].find((x) => x.error);
		if (failed) {
			reportAdminReadError("Expériences : compteurs", failed.error);
			setCountsError(true);
			return;
		}
		setCountsError(false);
		setCounts({
			pending: p.count || 0,
			verified: v.count || 0,
			rejected: r.count || 0
		});
	}, []);
	const fetchExperiences = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const { data, error } = await supabase.from("external_experiences").select("*, profile:profiles!external_experiences_user_id_fkey(first_name, last_name, avatar_url, role)").eq("verification_status", activeTab).order("created_at", { ascending: activeTab === "pending" });
		if (error) {
			reportAdminReadError("Expériences : liste", error);
			setListError(true);
			setExperiences([]);
			setLoading(false);
			return;
		}
		setListError(false);
		const exps = data || [];
		const allPaths = exps.flatMap((exp) => exp.screenshot_urls || []);
		await hydrateSignedUrls(allPaths);
		setExperiences(exps);
		setLoading(false);
	}, [activeTab]);
	(0, import_react.useEffect)(() => {
		fetchExperiences();
		fetchCounts();
	}, [fetchExperiences, fetchCounts]);
	const handleVerify = async (id, userId) => {
		const { error } = await supabase.from("external_experiences").update({ verification_status: "verified" }).eq("id", id);
		if (error) {
			toast.error("Erreur");
			return;
		}
		const { error: notifError } = await supabase.from("notifications").insert({
			user_id: userId,
			type: "experience_verified",
			title: "Expérience vérifiée",
			body: "Votre expérience externe a été validée et apparaît maintenant sur votre profil.",
			link: "/profile"
		});
		const { ok: logged } = await logAdminAction({
			action: "experience_verified",
			targetType: "profile",
			targetId: userId,
			metadata: { experience_id: id }
		});
		setExperiences((prev) => prev.filter((e) => e.id !== id));
		setCounts((prev) => ({
			...prev,
			pending: prev.pending - 1,
			verified: prev.verified + 1
		}));
		if (notifError) toast.warning("Expérience validée, notification du membre à refaire.");
		else if (!logged) toast.warning("Expérience validée, journal à compléter.");
		else toast.success("Expérience validée");
		refreshAdminBadges();
	};
	const handleReject = async () => {
		const reason = rejectModal.reason === "Autre" ? rejectModal.customReason : rejectModal.reason;
		if (!reason) {
			toast.error("Veuillez préciser un motif");
			return;
		}
		const exp = experiences.find((e) => e.id === rejectModal.id);
		const { error } = await supabase.from("external_experiences").update({
			verification_status: "rejected",
			admin_note: reason
		}).eq("id", rejectModal.id);
		if (error) {
			toast.error("Erreur");
			return;
		}
		if (exp) await supabase.from("notifications").insert({
			user_id: exp.user_id,
			type: "experience_rejected",
			title: "Expérience non validée",
			body: `Votre expérience n'a pas pu être validée. Motif : ${reason}.`,
			link: "/profile"
		});
		setExperiences((prev) => prev.filter((e) => e.id !== rejectModal.id));
		setCounts((prev) => ({
			...prev,
			pending: prev.pending - 1,
			rejected: prev.rejected + 1
		}));
		setRejectModal({
			open: false,
			id: "",
			reason: "",
			customReason: ""
		});
		toast.success("Expérience rejetée.");
		refreshAdminBadges();
	};
	const handleComplement = async () => {
		if (!complementModal.message.trim()) {
			toast.error("Veuillez écrire un message");
			return;
		}
		await supabase.from("notifications").insert({
			user_id: complementModal.userId,
			type: "experience_complement",
			title: "Complément demandé",
			body: complementModal.message,
			link: "/profile"
		});
		toast.success("Demande de complément envoyée");
		setComplementModal({
			open: false,
			id: "",
			userId: "",
			message: ""
		});
	};
	const rejectionReasons = [
		"Screenshot illisible",
		"Contenu incohérent",
		"Autre"
	];
	const renderExperienceCard = (exp, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "overflow-hidden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [exp.profile?.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatarImageUrl(exp.profile.avatar_url, 40),
							alt: "",
							className: "w-10 h-10 rounded-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm",
							children: exp.profile?.first_name?.charAt(0) || "?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium text-sm",
							children: [
								exp.profile?.first_name,
								" ",
								exp.profile?.last_name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground capitalize",
							children: exp.profile?.role || "·"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: activeTab === "verified" ? "default" : activeTab === "rejected" ? "destructive" : "secondary",
							className: "text-xs",
							children: [
								activeTab === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 mr-1" }), " Validée"] }),
								activeTab === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3 w-3 mr-1" }), " Refusée"] }),
								activeTab === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 mr-1" }),
									" #",
									idx + 1
								] })
							]
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground uppercase tracking-wide",
							children: "Plateforme"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: exp.platform_name || "Non renseigné"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground uppercase tracking-wide",
							children: "Durée"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: exp.duration || "Non renseigné"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground uppercase tracking-wide",
							children: "Date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: exp.experience_date || "Non renseigné"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground uppercase tracking-wide",
							children: "Lieu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: [exp.city, exp.country].filter(Boolean).join(", ") || "Non renseigné"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground uppercase tracking-wide mb-1",
					children: "Animaux"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: exp.animal_types || "Non renseigné"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground uppercase tracking-wide mb-1",
					children: "Résumé"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm whitespace-pre-line bg-muted/50 p-3 rounded-lg",
					children: exp.summary
				})] }),
				exp.admin_note && activeTab === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-destructive/5 border border-destructive/20 rounded-lg p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground uppercase tracking-wide mb-1",
						children: "Motif de refus"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: exp.admin_note
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: ["Soumise le ", format(new Date(exp.created_at), "dd MMMM yyyy", { locale: fr })]
				}),
				exp.screenshot_urls?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-3 w-3" }),
						" Screenshots (",
						exp.screenshot_urls.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-3 overflow-x-auto pb-2",
					children: exp.screenshot_urls.map((path, i) => {
						const url = signedUrls[path];
						if (!url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-52 w-40 bg-muted rounded-lg animate-pulse" }, i);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: `Screenshot ${i + 1}`,
							className: "h-52 rounded-lg border border-border object-contain bg-muted cursor-pointer hover:opacity-80 transition-opacity",
							onClick: () => setZoomedImg(url)
						}, i);
					})
				})] }),
				activeTab === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 pt-2 border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
							trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Valider"]
							}),
							title: "Valider cette expérience ?",
							description: "Elle apparaît sur le profil public du membre, qui reçoit une notification.",
							confirmLabel: "Valider",
							onConfirm: () => handleVerify(exp.id, exp.user_id)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "destructive",
							className: "gap-1.5",
							onClick: () => setRejectModal({
								open: true,
								id: exp.id,
								reason: "",
								customReason: ""
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }), " Refuser"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							className: "gap-1.5",
							onClick: () => setComplementModal({
								open: true,
								id: exp.id,
								userId: exp.user_id,
								message: ""
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "h-4 w-4" }), " Demander un complément"]
						})
					]
				})
			]
		})
	}, exp.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Expériences",
				description: "Expériences de garde déclarées hors Guardiens, à vérifier."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				value: activeTab,
				onValueChange: (v) => setActiveTab(v),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "pending",
						className: "gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3.5 w-3.5" }),
							" En attente",
							(countsError || counts.pending > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "ml-1 h-5 px-1.5 text-xs",
								children: countsError ? "?" : counts.pending
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "verified",
						className: "gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" }),
							" Validées (",
							countsError ? "?" : counts.verified,
							")"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
						value: "rejected",
						className: "gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5" }),
							" Refusées (",
							countsError ? "?" : counts.rejected,
							")"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: activeTab,
					className: "mt-4",
					children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-muted-foreground py-8 text-center",
						children: "Chargement…"
					}) : listError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
						detail: "Les expériences n'ont pas pu être lues.",
						onRetry: () => void fetchExperiences()
					}) : experiences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center py-12 text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-12 w-12 mx-auto mb-3 opacity-30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								activeTab === "pending" && "Toutes les expériences ont été vérifiées.",
								activeTab === "verified" && "Aucune expérience validée pour le moment",
								activeTab === "rejected" && "Aucune expérience refusée"
							]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-6",
						children: experiences.map((exp, idx) => renderExperienceCard(exp, idx))
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!zoomedImg,
				onOpenChange: (o) => !o && setZoomedImg(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "sr-only",
							children: "Capture d'écran agrandie"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "sr-only",
							children: "Aperçu agrandi de la capture d'écran soumise."
						}),
						zoomedImg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: zoomedImg,
							alt: "Screenshot",
							className: "w-full rounded-lg"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: rejectModal.open,
				onOpenChange: (o) => !o && setRejectModal({
					open: false,
					id: "",
					reason: "",
					customReason: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Refuser l'expérience" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Sélectionnez le motif de refus :"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: rejectionReasons.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: rejectModal.reason === r ? "default" : "outline",
									size: "sm",
									onClick: () => setRejectModal((s) => ({
										...s,
										reason: r
									})),
									children: r
								}, r))
							}),
							rejectModal.reason === "Autre" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: rejectModal.customReason,
								onChange: (e) => setRejectModal((s) => ({
									...s,
									customReason: e.target.value
								})),
								placeholder: "Précisez…",
								rows: 2
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setRejectModal({
							open: false,
							id: "",
							reason: "",
							customReason: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleReject,
						disabled: !rejectModal.reason || rejectModal.reason === "Autre" && !rejectModal.customReason,
						children: "Refuser"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: complementModal.open,
				onOpenChange: (o) => !o && setComplementModal({
					open: false,
					id: "",
					userId: "",
					message: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Demander un complément" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: complementModal.message,
						onChange: (e) => setComplementModal((s) => ({
							...s,
							message: e.target.value
						})),
						placeholder: "Que manque-t-il ? Ex : Screenshot plus lisible, dates précises…",
						rows: 3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setComplementModal({
							open: false,
							id: "",
							userId: "",
							message: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleComplement,
						disabled: !complementModal.message.trim(),
						children: "Envoyer"
					})] })
				] })
			})
		]
	});
};
//#endregion
export { AdminExperienceVerification as default };
