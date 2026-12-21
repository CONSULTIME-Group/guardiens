import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CircleX } from "../_libs/lucide-react43.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as ShieldX } from "../_libs/lucide-react140.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as startOfWeek } from "../_libs/date-fns5.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError, t as UNAVAILABLE_LABEL } from "./readError-XAr8jo_E.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { r as storageImageUrl, t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { t as UrlFilterNotice } from "./UrlFilterNotice-JS6KBHEz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminVerifications-K-XObJs8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AdminVerifications = () => {
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [urlParams, setUrlParams] = useSearchParams();
	const focusId = urlParams.get("id");
	const clearFocus = () => {
		const next = new URLSearchParams(urlParams);
		next.delete("id");
		setUrlParams(next, { replace: true });
	};
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [queueError, setQueueError] = (0, import_react.useState)(false);
	const [historyError, setHistoryError] = (0, import_react.useState)(false);
	const [busyUserId, setBusyUserId] = (0, import_react.useState)(null);
	const rejectingRef = (0, import_react.useRef)(false);
	const [metrics, setMetrics] = (0, import_react.useState)({
		pending: 0,
		verifiedWeek: 0,
		rejectedWeek: 0
	});
	const [rejectModal, setRejectModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		reason: "",
		customReason: ""
	});
	const [history, setHistory] = (0, import_react.useState)([]);
	const [historyFilter, setHistoryFilter] = (0, import_react.useState)("all");
	const [historyPage, setHistoryPage] = (0, import_react.useState)(0);
	const [historyTotal, setHistoryTotal] = (0, import_react.useState)(0);
	const PAGE_SIZE = 20;
	const [docModal, setDocModal] = (0, import_react.useState)({
		open: false,
		userId: null,
		docUrl: null,
		selfieUrl: null,
		name: "",
		status: null
	});
	const [revokeModal, setRevokeModal] = (0, import_react.useState)({
		open: false,
		userId: "",
		name: "",
		reason: ""
	});
	const [assets, setAssets] = (0, import_react.useState)({});
	const loadAssets = async (userId) => {
		if (assets[userId] && !assets[userId].loading) return assets[userId];
		setAssets((prev) => ({
			...prev,
			[userId]: {
				docUrl: null,
				selfieUrl: null,
				loading: true
			}
		}));
		const { data, error } = await supabase.functions.invoke("admin-manage-identity-verification", { body: {
			action: "preview",
			userId
		} });
		if (error) console.error("identity preview error", userId, error);
		const entry = {
			docUrl: data?.docUrl ?? null,
			selfieUrl: data?.selfieUrl ?? null,
			loading: false
		};
		setAssets((prev) => ({
			...prev,
			[userId]: entry
		}));
		return entry;
	};
	const openDocs = async (user) => {
		setDocModal({
			open: true,
			userId: user.id,
			docUrl: null,
			selfieUrl: null,
			name: `${user.first_name} ${user.last_name}`,
			status: user.identity_verification_status
		});
		const entry = await loadAssets(user.id);
		setDocModal((m) => m.userId === user.id ? {
			...m,
			docUrl: entry.docUrl,
			selfieUrl: entry.selfieUrl
		} : m);
	};
	const runIdentityAction = async (action, userId, reason) => {
		const { error } = await supabase.functions.invoke("admin-manage-identity-verification", { body: {
			action,
			userId,
			reason
		} });
		if (error) throw error;
	};
	const handleRemind = async (userId) => {
		setBusyUserId(userId);
		try {
			await runIdentityAction("remind", userId);
			toast.success("Relance envoyée au membre");
		} catch (error) {
			toast.error(error?.message || "Impossible d'envoyer la relance");
		} finally {
			setBusyUserId(null);
		}
	};
	const fetchQueue = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const SELECT = "id, first_name, last_name, email, avatar_url, identity_document_url, identity_selfie_url, identity_verification_status, created_at, updated_at";
		const [pendingFull, incompleteDoc, incompleteSelfie] = await Promise.all([
			supabase.from("profiles").select(SELECT).in("identity_verification_status", ["pending", "needs_review"]),
			supabase.from("profiles").select(SELECT).eq("identity_verification_status", "not_submitted").not("identity_document_url", "is", null),
			supabase.from("profiles").select(SELECT).eq("identity_verification_status", "not_submitted").not("identity_selfie_url", "is", null)
		]);
		const queueFailed = [
			pendingFull,
			incompleteDoc,
			incompleteSelfie
		].find((r) => r.error);
		if (queueFailed) {
			reportAdminReadError("Vérifications : file", queueFailed.error);
			setQueueError(true);
			setQueue([]);
			setLoading(false);
			return;
		}
		const map = /* @__PURE__ */ new Map();
		[
			...pendingFull.data || [],
			...incompleteDoc.data || [],
			...incompleteSelfie.data || []
		].forEach((p) => {
			map.set(p.id, p);
		});
		const merged = Array.from(map.values()).sort((a, b) => {
			const rank = (u) => u.identity_verification_status === "needs_review" ? 0 : 1;
			if (rank(a) !== rank(b)) return rank(a) - rank(b);
			return new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
		});
		setQueue(merged);
		const weekStart = startOfWeek(/* @__PURE__ */ new Date(), { weekStartsOn: 1 }).toISOString();
		const [verifiedRes, rejectedRes] = await Promise.all([supabase.from("identity_verification_logs").select("id", {
			count: "exact",
			head: true
		}).eq("result", "verified").gte("created_at", weekStart), supabase.from("identity_verification_logs").select("id", {
			count: "exact",
			head: true
		}).eq("result", "rejected").gte("created_at", weekStart)]);
		const countFailed = [verifiedRes, rejectedRes].find((r) => r.error);
		if (countFailed) {
			reportAdminReadError("Vérifications : compteurs", countFailed.error);
			setQueueError(true);
			setLoading(false);
			return;
		}
		setQueueError(false);
		setMetrics({
			pending: merged.length,
			verifiedWeek: verifiedRes.count || 0,
			rejectedWeek: rejectedRes.count || 0
		});
		setLoading(false);
	}, []);
	const fetchHistory = (0, import_react.useCallback)(async () => {
		let query = supabase.from("profiles").select("id, first_name, last_name, email, avatar_url, identity_document_url, identity_selfie_url, identity_verification_status, created_at, updated_at", { count: "exact" }).in("identity_verification_status", historyFilter === "all" ? [
			"verified",
			"rejected",
			"pending",
			"needs_review"
		] : [historyFilter]).order("updated_at", { ascending: false }).range(historyPage * PAGE_SIZE, (historyPage + 1) * PAGE_SIZE - 1);
		query = query.neq("identity_verification_status", "not_submitted");
		const { data, count, error } = await query;
		if (error) {
			reportAdminReadError("Vérifications : historique", error);
			setHistoryError(true);
			setHistory([]);
			return;
		}
		setHistoryError(false);
		setHistory(data || []);
		setHistoryTotal(count || 0);
		if (data?.length) {
			const rejectedIds = data.filter((u) => u.identity_verification_status === "rejected").map((u) => u.id);
			if (rejectedIds.length) {
				const { data: logs } = await supabase.from("identity_verification_logs").select("user_id, rejection_reason, created_at").in("user_id", rejectedIds).eq("result", "rejected").order("created_at", { ascending: false });
				const reasonMap = {};
				logs?.forEach((log) => {
					if (!reasonMap[log.user_id]) reasonMap[log.user_id] = log.rejection_reason || "";
				});
				setHistory((prev) => prev.map((u) => ({
					...u,
					_rejectionReason: reasonMap[u.id] || ""
				})));
			}
		}
	}, [historyFilter, historyPage]);
	const [attemptCounts, setAttemptCounts] = (0, import_react.useState)({});
	const [userLogs, setUserLogs] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!queue.length) return;
		const ids = queue.map((u) => u.id);
		supabase.from("identity_verification_logs").select("user_id, result, rejection_reason, document_type, created_at").in("user_id", ids).order("created_at", { ascending: false }).then(({ data }) => {
			const counts = {};
			const logs = {};
			data?.forEach((log) => {
				counts[log.user_id] = (counts[log.user_id] || 0) + 1;
				if (!logs[log.user_id]) logs[log.user_id] = [];
				logs[log.user_id].push(log);
			});
			setAttemptCounts(counts);
			setUserLogs(logs);
		});
	}, [queue]);
	(0, import_react.useEffect)(() => {
		fetchQueue();
	}, [fetchQueue]);
	(0, import_react.useEffect)(() => {
		fetchHistory();
	}, [fetchHistory]);
	const refreshAll = () => {
		fetchQueue();
		fetchHistory();
	};
	const handleApprove = async (userId) => {
		setBusyUserId(userId);
		try {
			await runIdentityAction("approve", userId);
			toast.success("Identité validée");
			refreshAll();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch (error) {
			toast.error(error?.message || "Impossible de valider cette vérification");
		} finally {
			setBusyUserId(null);
		}
	};
	const handleReject = async () => {
		const reason = rejectModal.reason === "Autre" ? rejectModal.customReason : rejectModal.reason;
		if (!reason) {
			toast.error("Veuillez préciser un motif");
			return;
		}
		if (rejectingRef.current) return;
		rejectingRef.current = true;
		setBusyUserId(rejectModal.userId);
		try {
			await runIdentityAction("reject", rejectModal.userId, reason);
			toast.success("Document refusé");
			setRejectModal({
				open: false,
				userId: "",
				reason: "",
				customReason: ""
			});
			refreshAll();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch (error) {
			toast.error(error?.message || "Impossible de refuser cette vérification");
		} finally {
			rejectingRef.current = false;
			setBusyUserId(null);
		}
	};
	const handleRequestResend = async (userId) => {
		setBusyUserId(userId);
		try {
			await runIdentityAction("request_resend", userId);
			toast.success("Demande de nouveau document envoyée");
			refreshAll();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch (error) {
			toast.error(error?.message || "Impossible d'envoyer la demande");
		} finally {
			setBusyUserId(null);
		}
	};
	const handleRevoke = async () => {
		if (!revokeModal.reason.trim()) {
			toast.error("Précisez un motif");
			return;
		}
		setBusyUserId(revokeModal.userId);
		try {
			await runIdentityAction("revoke", revokeModal.userId, revokeModal.reason);
			toast.success("Vérification révoquée");
			setRevokeModal({
				open: false,
				userId: "",
				name: "",
				reason: ""
			});
			refreshAll();
			window.dispatchEvent(new Event("admin-badges-refresh"));
		} catch (error) {
			toast.error(error?.message || "Impossible de révoquer cette vérification");
		} finally {
			setBusyUserId(null);
		}
	};
	const rejectionReasons = [
		"Photo floue",
		"Document expiré",
		"Selfie ne correspond pas",
		"Document non conforme",
		"Autre"
	];
	const statusBadge = (status) => {
		switch (status) {
			case "verified": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-success-soft text-success border-0",
				children: "Validée"
			});
			case "rejected": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-destructive/10 text-destructive border-0",
				children: "Refusée"
			});
			case "pending": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-warning-soft text-warning-foreground border-0",
				children: "En attente"
			});
			case "needs_review": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				className: "bg-info/10 text-info border-0",
				children: "Revue humaine"
			});
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "outline",
				children: status
			});
		}
	};
	const totalPages = Math.ceil(historyTotal / PAGE_SIZE);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground py-8 text-center",
		children: "Chargement…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Vérifications ID",
				description: "Pièces d'identité envoyées par les membres, à valider ou refuser."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-warning-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-5 w-5 text-warning" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: queueError ? UNAVAILABLE_LABEL : metrics.pending
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "En attente"
						})] })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-success-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-5 w-5 text-success" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: queueError ? UNAVAILABLE_LABEL : metrics.verifiedWeek
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Validées cette semaine"
						})] })]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 rounded-lg bg-destructive/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-destructive" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: queueError ? UNAVAILABLE_LABEL : metrics.rejectedWeek
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Refusées cette semaine"
						})] })]
					}) })
				]
			}),
			focusId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlFilterNotice, {
				label: "Vérification de ce membre mise en avant",
				notFound: !loading && !queueError && !queue.some((u) => u.id === focusId),
				notFoundText: "Ce membre n'a aucune vérification en attente. Consultez l'historique ci-dessous.",
				onClear: clearFocus
			}),
			queueError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: "La file des vérifications n'a pas pu être lue.",
				onRetry: () => void fetchQueue()
			}),
			queue.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-heading text-lg font-semibold",
					children: [
						"En attente de traitement (",
						queue.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-6",
					children: (focusId && queue.some((u) => u.id === focusId) ? queue.filter((u) => u.id === focusId) : queue).map((user, idx) => {
						const attempts = attemptCounts[user.id] || 0;
						const hasDoc = !!user.identity_document_url;
						const hasSelfie = !!user.identity_selfie_url;
						const isIncomplete = user.identity_verification_status === "not_submitted" && (!hasDoc || !hasSelfie);
						const needsReview = user.identity_verification_status === "needs_review";
						const reviewReason = needsReview ? (userLogs[user.id] || []).find((l) => l.result === "needs_review")?.rejection_reason || null : null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [user.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarImageUrl(user.avatar_url, 40),
												alt: "",
												className: "w-10 h-10 rounded-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-sm",
												children: user.first_name?.charAt(0) || "?"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "font-medium break-words",
													children: [
														user.first_name,
														" ",
														user.last_name
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-muted-foreground break-all",
													children: [
														"ID: ",
														user.id.slice(0, 8),
														"…"
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [
												needsReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-info/10 text-info border-0 text-xs",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 mr-1" }), " Revue humaine demandée"]
												}),
												isIncomplete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													className: "bg-warning-soft text-warning-foreground border-0 text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 mr-1" }),
														" Dossier incomplet (",
														hasSelfie ? "pièce manquante" : "selfie manquant",
														")"
													]
												}),
												attempts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "outline",
													className: "text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 mr-1" }),
														" Tentative n°",
														attempts + 1
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													className: "text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3 mr-1" }),
														" ",
														format(new Date(user.updated_at), "d MMM yyyy HH:mm", { locale: fr })
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-muted-foreground font-mono",
													children: ["#", idx + 1]
												})
											]
										})]
									}),
									needsReview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-info/30 bg-info/5 p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-info uppercase tracking-wide",
												children: "Proposition de l'IA, à confirmer"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: reviewReason ? `Motif proposé par l'IA : ${reviewReason}` : "Motif à établir : contrôlez la pièce à l'oeil."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground mt-1",
												children: "Dates contrôlées par le code. Le membre lit « Pièce en cours de vérification » et reçoit votre décision : Valider, ou Refuser avec un motif."
											})
										]
									}),
									(hasDoc || hasSelfie) && !assets[user.id]?.docUrl && !assets[user.id]?.selfieUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "outline",
										disabled: assets[user.id]?.loading,
										onClick: () => void loadAssets(user.id),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5 mr-1.5" }),
											" ",
											assets[user.id]?.loading ? "Ouverture du dossier…" : "Ouvrir le dossier"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 md:grid-cols-3 gap-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
													children: "Document d'identité"
												}), assets[user.id]?.docUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: assets[user.id]?.docUrl ?? void 0,
													alt: "Document",
													className: "w-full h-48 object-contain rounded-lg border bg-muted cursor-pointer hover:opacity-80 transition-opacity",
													onClick: () => setDocModal({
														open: true,
														userId: user.id,
														docUrl: assets[user.id]?.docUrl ?? null,
														selfieUrl: assets[user.id]?.selfieUrl ?? null,
														name: `${user.first_name} ${user.last_name}`,
														status: user.identity_verification_status
													})
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-48 rounded-lg border bg-muted flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground px-2 text-center",
													children: user.identity_document_url && assets[user.id] && !assets[user.id].loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-warning" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Document déposé mais inaccessible" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] opacity-70 break-all",
															children: user.identity_document_url
														})
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user.identity_document_url ? "Pièce déposée, ouvrez le dossier pour la voir" : "Pièce d'identité non fournie" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
													children: "Selfie"
												}), assets[user.id]?.selfieUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: assets[user.id]?.selfieUrl ?? void 0,
													alt: "Selfie",
													className: "w-full h-48 object-contain rounded-lg border bg-muted"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-48 rounded-lg border bg-muted flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground px-2 text-center",
													children: user.identity_selfie_url && assets[user.id] && !assets[user.id].loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-warning" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Selfie déposé mais inaccessible" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] opacity-70 break-all",
															children: user.identity_selfie_url
														})
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user.identity_selfie_url ? "Selfie déposé, ouvrez le dossier pour le voir" : "Selfie non fourni" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
													children: "Photo de profil"
												}), user.avatar_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: storageImageUrl(user.avatar_url, {
														width: 384,
														height: 384,
														resize: "contain"
													}),
													alt: "Profil",
													className: "w-full h-48 object-contain rounded-lg border bg-muted"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "w-full h-48 rounded-lg border bg-muted flex items-center justify-center text-xs text-muted-foreground",
													children: "Aucune photo"
												})]
											})
										]
									}),
									(() => {
										const logs = userLogs[user.id] || [];
										const events = [];
										events.push({
											ts: user.created_at,
											label: "Inscription du membre",
											tone: "muted"
										});
										if (user.identity_document_url) events.push({
											ts: user.updated_at,
											label: "Pièce d'identité déposée",
											tone: "info"
										});
										if (user.identity_selfie_url) events.push({
											ts: user.updated_at,
											label: "Selfie déposé",
											tone: "info"
										});
										logs.forEach((log) => {
											events.push({
												ts: log.created_at,
												label: log.result === "verified" ? "Validée par l'admin" : log.result === "rejected" ? "Refusée" : log.result === "needs_review" ? "Mise en revue humaine" : `Décision : ${log.result}`,
												tone: log.result === "verified" ? "success" : log.result === "rejected" ? "destructive" : "warning",
												detail: log.rejection_reason || log.document_type || void 0
											});
										});
										events.sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
										if (!events.length) return null;
										const toneClass = (t) => t === "success" ? "bg-success" : t === "destructive" ? "bg-destructive" : t === "warning" ? "bg-warning" : t === "info" ? "bg-info" : "bg-muted-foreground/40";
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-lg border border-border bg-muted/30 p-3 space-y-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
												children: "Historique du dossier"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
												className: "space-y-1.5",
												children: events.slice(0, 8).map((ev, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-start gap-2 text-xs",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${toneClass(ev.tone)}` }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground tabular-nums shrink-0 w-36",
															children: format(new Date(ev.ts), "d MMM yyyy HH:mm", { locale: fr })
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: ev.label
														}),
														ev.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-muted-foreground italic",
															children: [", ", ev.detail]
														})
													]
												}, i))
											})]
										});
									})(),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-3 pt-2 border-t border-border",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												className: "gap-1.5",
												disabled: busyUserId === user.id,
												onClick: () => handleApprove(user.id),
												title: isIncomplete ? "Dossier incomplet, validation possible sur la base des éléments fournis" : void 0,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
													" ",
													busyUserId === user.id ? "Validation..." : "Valider"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "destructive",
												className: "gap-1.5",
												disabled: busyUserId === user.id,
												onClick: () => setRejectModal({
													open: true,
													userId: user.id,
													reason: "",
													customReason: ""
												}),
												title: isIncomplete ? "Dossier incomplet, décision possible sur la base des éléments fournis" : void 0,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-4 w-4" }), " Refuser"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "outline",
												className: "gap-1.5",
												disabled: busyUserId === user.id,
												onClick: () => handleRequestResend(user.id),
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }),
													" ",
													isIncomplete ? "Réinitialiser le dossier" : "Demander nouveau document"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												size: "sm",
												variant: "secondary",
												className: "gap-1.5",
												disabled: busyUserId === user.id,
												onClick: () => handleRemind(user.id),
												title: "Renvoyer une notification + email pour relancer le membre",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), " Relancer"]
											})
										]
									})
								]
							})
						}, user.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-lg font-semibold",
						children: "Historique des vérifications"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							"all",
							"verified",
							"rejected",
							"pending",
							"needs_review"
						].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: historyFilter === f ? "default" : "outline",
							onClick: () => {
								setHistoryFilter(f);
								setHistoryPage(0);
							},
							children: {
								all: "Toutes",
								verified: "Validées",
								rejected: "Refusées",
								pending: "En attente",
								needs_review: "Revue humaine"
							}[f]
						}, f))
					})]
				}), historyError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					detail: "L'historique n'a pas pu être lu.",
					onRetry: () => void fetchHistory()
				}) : history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center py-12 text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-12 w-12 mx-auto mb-3 text-primary/40" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: historyFilter === "pending" ? "Aucune vérification en attente" : "Aucune vérification trouvée"
						}),
						historyFilter === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Toutes les demandes ont été traitées."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-lg border bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { className: "w-12" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Membre" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "hidden md:table-cell",
							children: "Email"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "hidden md:table-cell",
							children: "Soumission"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "hidden md:table-cell",
							children: "Traitement"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "hidden lg:table-cell",
							children: "Motif"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-right",
							children: "Actions"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: history.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
							className: "h-8 w-8",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, { src: user.avatar_url || void 0 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
								className: "text-xs",
								children: user.first_name?.charAt(0) || "?"
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "font-medium",
							children: [
								user.first_name,
								" ",
								user.last_name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm text-muted-foreground break-all",
							children: user.email
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm",
							children: format(new Date(user.created_at), "d MMM yyyy", { locale: fr })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden md:table-cell text-sm",
							children: format(new Date(user.updated_at), "d MMM yyyy", { locale: fr })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: statusBadge(user.identity_verification_status) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "hidden lg:table-cell text-sm text-muted-foreground max-w-[200px] truncate",
							children: user._rejectionReason || "·"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs",
									onClick: () => void openDocs(user),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5" }), " Doc"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs",
									onClick: () => window.open(`/profil/${user.id}`, "_blank"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " Profil"]
								}),
								["pending", "needs_review"].includes(user.identity_verification_status) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs text-success hover:text-success",
									disabled: busyUserId === user.id,
									onClick: () => handleApprove(user.id),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5" }), " Valider"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs text-destructive hover:text-destructive",
									disabled: busyUserId === user.id,
									onClick: () => setRejectModal({
										open: true,
										userId: user.id,
										reason: "",
										customReason: ""
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-3.5 w-3.5" }), " Invalider"]
								})] }),
								user.identity_verification_status === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-8 gap-1 text-xs text-destructive hover:text-destructive",
									onClick: () => setRevokeModal({
										open: true,
										userId: user.id,
										name: `${user.first_name} ${user.last_name}`,
										reason: ""
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-3.5 w-3.5" }), " Révoquer"]
								})
							]
						}) })
					] }, user.id)) })] })
				}), totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							historyTotal,
							" résultat",
							historyTotal > 1 ? "s" : ""
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: historyPage === 0,
								onClick: () => setHistoryPage((p) => p - 1),
								children: "Précédent"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm py-2 px-2",
								children: [
									historyPage + 1,
									" / ",
									totalPages
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: historyPage >= totalPages - 1,
								onClick: () => setHistoryPage((p) => p + 1),
								children: "Suivant"
							})
						]
					})]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: rejectModal.open,
				onOpenChange: (o) => !o && setRejectModal({
					open: false,
					userId: "",
					reason: "",
					customReason: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Refuser le document" }) }),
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
								placeholder: "Précisez le motif…",
								rows: 2
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setRejectModal({
							open: false,
							userId: "",
							reason: "",
							customReason: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleReject,
						disabled: busyUserId === rejectModal.userId || !rejectModal.reason || rejectModal.reason === "Autre" && !rejectModal.customReason,
						children: busyUserId === rejectModal.userId ? "Refus en cours..." : "Refuser"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: docModal.open,
				onOpenChange: (o) => !o && setDocModal({
					open: false,
					userId: null,
					docUrl: null,
					selfieUrl: null,
					name: "",
					status: null
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-3xl w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Documents, ", docModal.name] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase",
									children: "Pièce d'identité"
								}), docModal.docUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: docModal.docUrl,
									alt: "Document",
									className: "w-full rounded-lg border"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-48 rounded-lg border bg-muted flex items-center justify-center text-sm text-muted-foreground",
									children: "Non fourni"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase",
									children: "Selfie"
								}), docModal.selfieUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: docModal.selfieUrl,
									alt: "Selfie",
									className: "w-full rounded-lg border"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-48 rounded-lg border bg-muted flex items-center justify-center text-sm text-muted-foreground",
									children: "Non fourni"
								})]
							})]
						}),
						docModal.userId && docModal.status !== "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "gap-2 sm:gap-2 flex-wrap",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => setDocModal({
										open: false,
										userId: null,
										docUrl: null,
										selfieUrl: null,
										name: "",
										status: null
									}),
									children: "Fermer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "destructive",
									className: "gap-1.5",
									disabled: busyUserId === docModal.userId,
									onClick: () => {
										setRejectModal({
											open: true,
											userId: docModal.userId,
											reason: "",
											customReason: ""
										});
										setDocModal({
											open: false,
											userId: null,
											docUrl: null,
											selfieUrl: null,
											name: "",
											status: null
										});
									},
									title: !docModal.docUrl || !docModal.selfieUrl ? "Dossier incomplet, décision possible sur la base des éléments fournis" : void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldX, { className: "h-4 w-4" }), " Invalider"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "gap-1.5",
									disabled: busyUserId === docModal.userId,
									onClick: async () => {
										const uid = docModal.userId;
										setDocModal({
											open: false,
											userId: null,
											docUrl: null,
											selfieUrl: null,
											name: "",
											status: null
										});
										await handleApprove(uid);
									},
									title: !docModal.docUrl || !docModal.selfieUrl ? "Dossier incomplet, validation possible sur la base des éléments fournis (selfie + photo de profil)" : void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), " Valider"]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: revokeModal.open,
				onOpenChange: (o) => !o && setRevokeModal({
					open: false,
					userId: "",
					name: "",
					reason: ""
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Révoquer la vérification" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Retirer le badge « ID vérifiée » de ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: revokeModal.name }),
							". Cette action est irréversible."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: revokeModal.reason,
						onChange: (e) => setRevokeModal((s) => ({
							...s,
							reason: e.target.value
						})),
						placeholder: "Motif de la révocation…",
						rows: 3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setRevokeModal({
							open: false,
							userId: "",
							name: "",
							reason: ""
						}),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleRevoke,
						disabled: !revokeModal.reason.trim(),
						children: "Révoquer"
					})] })
				] })
			})
		]
	});
};
//#endregion
export { AdminVerifications as default };
