import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Archive } from "../_libs/lucide-react4.mjs";
import { t as ArrowUpDown } from "../_libs/lucide-react7.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Download } from "../_libs/lucide-react57.mjs";
import { t as Ellipsis } from "../_libs/lucide-react60.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as PenLine } from "../_libs/lucide-react121.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as UserRound } from "../_libs/lucide-react158.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as ConfirmDialog } from "./ConfirmDialog-Bw1PazPn.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { a as missionCategoryLabel, r as MISSION_CATEGORY_LABEL, t as ENTRAIDE_FILTER_CATEGORIES } from "./missionCategories-CoPyOVKo.mjs";
import { t as logAdminAction$1 } from "./adminJournal-BjyfBT48.mjs";
import { t as logAdminMessageFailure } from "./adminMessageFailure-DlGX_BNU.mjs";
import { t as createSeqGuard } from "./requestSeq-CQvSq5Pr.mjs";
import { n as downloadCsv, t as buildCsv } from "./csv-BM00pmrW.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as ownerAbsentDays } from "./ownerAbsence-D4niwPfs.mjs";
import { n as isNewMission, s as readNewsVisitSince } from "./useAdminNews-CIDVzTzC.mjs";
import { c as DropdownMenuSeparator, f as DropdownMenuTrigger, i as DropdownMenuItem, n as DropdownMenuContent, t as DropdownMenu } from "./dropdown-menu-3_ZBhBD4.mjs";
import { t as calendarDate } from "./calendarDate-DnA-j8WG.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as UrlFilterNotice } from "./UrlFilterNotice-JS6KBHEz.mjs";
import { u as missionSituation } from "./listingSituation-DlX8igGM.mjs";
import { t as WriteToMemberDialog } from "./WriteToMemberDialog-S5iPR8-R.mjs";
import { t as OwnerAbsenceBadge } from "./OwnerAbsenceBadge-Weln74yF.mjs";
import { r as daysUntil } from "./listingUrgency-n6_lZXD-.mjs";
import { t as memberMessageDrafts } from "./memberMessageDrafts-o6tS69EA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminSmallMissions-DjCvVz42.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function parisDateKey(now) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const values = new Map(parts.map((part) => [part.type, part.value]));
	return `${values.get("year")}-${values.get("month")}-${values.get("day")}`;
}
/**
* Clé de date Paris (AAAA-MM-JJ) de l'échéance. La fin de journée est
* 23:59:59 heure de Paris, été comme hiver : on compare les dates civiles
* de Paris, pas les timestamps UTC. Une date invalide garde le comportement
* actuel : jamais dépassée.
*/
var parisDayOf = (iso) => {
	const d = new Date(iso);
	if (isNaN(d.getTime())) return "9999-12-31";
	return parisDateKey(d);
};
/** Motif lisible du refus, ou null si la diffusion est permise. */
function proximityBlockReason(m, now = /* @__PURE__ */ new Date()) {
	if (m.hidden_by || m.hidden_at || m.moderation_hidden_at) return "Publication masquée, diffusion impossible.";
	if (m.status === "cancelled") return "Publication annulée, diffusion impossible.";
	if (m.status === "completed") return "Publication terminée, diffusion impossible.";
	if (m.closed_at) return "Publication clôturée, diffusion impossible.";
	if (m.status === "in_progress") return "Une personne est déjà retenue, diffusion impossible.";
	if (m.status !== "open") return "Publication non ouverte, diffusion impossible.";
	const today = parisDateKey(now);
	if (m.end_date && parisDayOf(m.end_date) < today) return "Date de fin dépassée, diffusion impossible.";
	if (m.mission_type !== "offre" && m.date_needed && parisDayOf(m.date_needed) < today) return "Date de besoin dépassée, diffusion impossible.";
	return null;
}
var PROXIMITY_SUCCESS_STATUSES = [
	"sent",
	"delivered",
	"opened",
	"clicked"
];
var NOTIFIED_SCOPE = "Envois réussis des vagues automatiques et des campagnes de proximité, une personne comptée une fois par publication. Les envois en attente ou en échec ne sont pas comptés.";
var norm = (e) => (e ?? "").trim().toLowerCase();
/** Pur : compte par publication les destinataires distincts. */
function reconcileNotified(queue, helperEmails, proximity) {
	const seen = /* @__PURE__ */ new Map();
	const add = (mission, key) => {
		if (!mission || !key) return;
		let s = seen.get(mission);
		if (!s) seen.set(mission, s = /* @__PURE__ */ new Set());
		s.add(key);
	};
	for (const q of queue) {
		if (!q.helper_id) continue;
		const email = norm(helperEmails[q.helper_id]);
		add(q.mission_id, email ? `e:${email}` : `u:${q.helper_id}`);
	}
	for (const p of proximity) {
		const email = norm(p.email);
		if (email) add(p.mission_id, `e:${email}`);
	}
	const out = {};
	seen.forEach((s, k) => {
		out[k] = s.size;
	});
	return out;
}
var CHUNK = 100;
async function loadNotifiedCounts() {
	const queueRes = await fetchAllRows((from, to) => supabase.from("mission_notification_queue").select("mission_id, helper_id").eq("status", "sent").order("id", { ascending: true }).range(from, to));
	const campaignsRes = await fetchAllRows((from, to) => supabase.from("mass_emails").select("id, filters").eq("segment", "proximity").order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to));
	const missionByCampaign = /* @__PURE__ */ new Map();
	for (const c of campaignsRes.rows) {
		const mid = c.filters?.mission_id;
		if (typeof mid === "string" && mid) missionByCampaign.set(c.id, mid);
	}
	const campaignIds = [...missionByCampaign.keys()];
	const proximity = [];
	for (let i = 0; i < campaignIds.length; i += CHUNK) {
		const chunk = campaignIds.slice(i, i + CHUNK);
		const res = await fetchAllRows((from, to) => supabase.from("mass_email_sends").select("mass_email_id, recipient_email").in("mass_email_id", chunk).in("status", PROXIMITY_SUCCESS_STATUSES).order("id", { ascending: true }).range(from, to));
		for (const r of res.rows) proximity.push({
			mission_id: missionByCampaign.get(r.mass_email_id),
			email: r.recipient_email
		});
	}
	const helperIds = [...new Set(queueRes.rows.map((q) => q.helper_id).filter(Boolean))];
	const helperEmails = {};
	if (proximity.length > 0) for (let i = 0; i < helperIds.length; i += CHUNK) {
		const { data, error } = await supabase.from("profiles").select("id, email").in("id", helperIds.slice(i, i + CHUNK));
		if (error) throw error;
		for (const p of data ?? []) helperEmails[p.id] = p.email;
	}
	return reconcileNotified(queueRes.rows, helperEmails, proximity);
}
/**
* ProximityCampaignCard, envoi ciblé d'une annonce d'entraide de proximité.
*
* Flux : saisie mission_id + rayon, "Prévisualiser" (compte + liste), puis clic
* explicite "Envoyer" pour déclencher l'edge function send-mass-email-proximity.
* Aucun envoi n'a jamais lieu sans clic sur "Envoyer" après aperçu.
*/
var DEFAULT_MISSION_ID = "eeaf2091-e5db-49b8-9402-2513abf316db";
var DEFAULT_RADIUS = 50;
var ProximityCampaignCard = ({ initialMissionId, initialRadiusKm, autoPreview = false, hideHeader = false, maxRadiusKm = 500 } = {}) => {
	const [missionId, setMissionId] = (0, import_react.useState)(initialMissionId ?? DEFAULT_MISSION_ID);
	const [radiusKm, setRadiusKm] = (0, import_react.useState)(Math.min(initialRadiusKm ?? DEFAULT_RADIUS, maxRadiusKm));
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
	const [confirmInput, setConfirmInput] = (0, import_react.useState)("");
	const sendingRef = (0, import_react.useRef)(false);
	const previewSeq = (0, import_react.useRef)(0);
	const handlePreview = async () => {
		if (!missionId.trim()) {
			toast.error("Renseignez un mission_id");
			return;
		}
		const seq = ++previewSeq.current;
		setLoading(true);
		setPreview(null);
		try {
			const { data, error } = await supabase.functions.invoke("send-mass-email-proximity", { body: {
				mode: "preview",
				mission_id: missionId.trim(),
				radius_km: radiusKm
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			if (seq === previewSeq.current) setPreview(data);
		} catch (err) {
			toast.error(err.message || "Erreur lors de l'aperçu");
		} finally {
			setLoading(false);
		}
	};
	const handleSend = async () => {
		if (!preview || sendingRef.current) return;
		sendingRef.current = true;
		setConfirmOpen(false);
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-mass-email-proximity", { body: {
				mode: "send",
				mission_id: missionId.trim(),
				radius_km: radiusKm,
				expected_count: preview.count
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			const d = data;
			const issues = [
				d.uncertain ? `${d.uncertain} issue(s) incertaine(s), ne pas renvoyer` : "",
				d.journalFailed ? `${d.journalFailed} envoi(s) non journalisé(s)` : "",
				d.finishFailed ? `${d.finishFailed} réservation(s) non finalisée(s)` : "",
				d.blocked ? `${d.blocked} adresse(s) bloquée(s), réservation indisponible` : "",
				d.skippedBusy ? `${d.skippedBusy} adresse(s) déjà en cours d'envoi` : "",
				d.failed ? `${d.failed} refus du fournisseur` : "",
				d.campaign_update_failed ? "campagne non mise à jour" : ""
			].filter(Boolean);
			const msg = `Envoi terminé, ${d.sent} email(s) confirmé(s)${issues.length ? `. ${issues.join(" ; ")}` : ""}.`;
			if (d.needsReconciliation || issues.length) toast.warning(d.needsReconciliation ? `${msg} Rapprochement à faire par l'équipe avant tout nouvel envoi.` : msg, { duration: Infinity });
			else toast.success(msg);
			setPreview(null);
			setConfirmInput("");
		} catch (err) {
			toast.error(err.message || "Erreur lors de l'envoi");
		} finally {
			sendingRef.current = false;
			setSending(false);
		}
	};
	const invalidatePreview = () => {
		previewSeq.current++;
		setPreview(null);
		setConfirmInput("");
	};
	const autoPreviewRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!autoPreview || autoPreviewRef.current) return;
		if (!missionId.trim()) return;
		autoPreviewRef.current = true;
		handlePreview();
	}, [autoPreview]);
	const missionType = preview?.mission?.mission_type ?? "besoin";
	const subject = preview ? preview.subject ?? (missionType === "offre" ? `Près de chez vous, ${preview.author_first_name || "un membre"} propose son aide, pour 0 €` : `Près de chez vous, ${preview.author_first_name || "un membre"} cherche un coup de main`) : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "border-primary/30",
		children: [
			!hideHeader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Annonce d'entraide à proximité"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Cible les inscrits situés dans un rayon donné autour de l'auteur d'une petite mission. Exclut l'auteur, les emails supprimés et les opt-out. Aucun envoi tant que vous ne cliquez pas sur Envoyer."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-[1fr,140px,auto] gap-3 items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "prox-mission-id",
								children: "ID de la mission"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "prox-mission-id",
								value: missionId,
								onChange: (e) => {
									setMissionId(e.target.value);
									invalidatePreview();
								},
								placeholder: "uuid de la small_mission"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "prox-radius",
								children: "Rayon (km)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "prox-radius",
								type: "number",
								min: 1,
								max: maxRadiusKm,
								value: radiusKm,
								onChange: (e) => {
									setRadiusKm(Math.max(1, Math.min(maxRadiusKm, Number(e.target.value) || Math.min(50, maxRadiusKm))));
									invalidatePreview();
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: handlePreview,
							disabled: loading || sending,
							children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), "Calcul,"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 mr-2" }), "Prévisualiser"] })
						})
					]
				}), preview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 pt-2 border-t border-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Mission : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: preview.mission.title })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs uppercase tracking-wide text-muted-foreground",
									children: missionType === "projet" ? "Projet participatif" : missionType === "offre" ? "Offre d'aide" : "Demande d'aide"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: ["Auteur : ", preview.author_first_name || "(inconnu)"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Nouveaux destinataires : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-base",
									children: preview.count
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: ["Déjà prévenus, exclus : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: preview.already_notified ?? 0 })]
								})
							]
						}),
						preview.mission.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded border border-border bg-muted/20 p-3 text-xs italic text-muted-foreground",
							children: preview.mission.excerpt
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded border border-border bg-muted/30 p-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold mb-1",
								children: "Objet"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: subject })]
						}),
						preview.count === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: (preview.already_notified ?? 0) > 0 ? "Aucun nouveau destinataire : tout le monde dans ce rayon a déjà été prévenu pour cette annonce." : "Aucun destinataire dans ce rayon."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-[380px] overflow-y-auto border border-border rounded",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, {
									className: "sticky top-0 bg-background",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Prénom" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Ville" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
											className: "text-right",
											children: "Distance"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" })
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: preview.recipients.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs",
										children: r.first_name || "(sans prénom)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs",
										children: r.city || "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-xs text-right",
										children: [r.distance_km, " km"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-xs font-mono",
										children: r.email
									})
								] }, r.email)) })] })
							}),
							preview.truncated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Liste tronquée pour l'affichage. L'envoi couvrira l'intégralité des ",
									preview.count,
									" destinataires."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => {
										setConfirmInput("");
										setConfirmOpen(true);
									},
									disabled: sending || preview.count === 0,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }),
										"Envoyer à ",
										preview.count,
										" destinataire",
										preview.count > 1 ? "s" : ""
									]
								})
							})
						] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmOpen,
				onOpenChange: (open) => {
					setConfirmOpen(open);
					if (!open) setConfirmInput("");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Confirmer l'envoi de proximité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Pour confirmer l'envoi à",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									preview?.count ?? 0,
									" destinataire",
									(preview?.count ?? 0) > 1 ? "s" : ""
								] }),
								" ",
								"autour de la mission ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: preview?.mission.title }),
								", saisissez le nombre exact ci-dessous."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								autoFocus: true,
								inputMode: "numeric",
								placeholder: String(preview?.count ?? 0),
								value: confirmInput,
								onChange: (e) => setConfirmInput(e.target.value.replace(/\D/g, ""))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Un email personnalisé par destinataire, jamais de copie groupée. Action irréversible."
							})
						]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: handleSend,
					disabled: sending || !preview || Number(confirmInput) !== preview.count,
					children: sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), " Envoi,"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), " Envoyer maintenant"] })
				})] })] })
			})
		]
	});
};
/**
* Lot ENT-ADM1 (29/11/2026, maquette Claude Design « Admin Entraide et
* Sorties : avant / après », « ok go » de Jérémie) : la page Entraide de
* l'admin dit, pour chaque besoin ouvert, ce qu'il est, ce qui se passe en
* une phrase et le geste utile. Module pur.
*
* Doctrine : un besoin qui parle d'animaux devient une garde quand quelqu'un
* s'installe chez l'auteur (sit_mode at_home) ; l'animal confié chez l'aidant
* (at_helper) ou des passages (visits) restent un coup de main.
*/
var MISSION_KIND_LABEL = {
	home_sit: "C'est une garde",
	helper_offer: "Propose son aide",
	pet_at_helper: "Animal chez l'aidant",
	pet_visits: "Passages chez l'auteur",
	help: "Coup de main"
};
/** Une personne qui cherche des gardes ou propose ses services, publiée comme un besoin. */
var OFFER_RX = /\bje\s+(re)?cherche\s+des?\s+(opportunit\w*|gardes?|missions?)\b|\bje\s+propose\s+(mes\s+services|de\s+garder|mon\s+aide)\b|\bdisponible\s+pour\s+(garder|des\s+gardes)\b/i;
function missionKind(m) {
	const text = `${m.title ?? ""} ${m.description ?? ""}`;
	if (OFFER_RX.test(text)) return "helper_offer";
	if (m.category === "animals") {
		if (m.sit_mode === "at_home") return "home_sit";
		if (m.sit_mode === "at_helper") return "pet_at_helper";
		if (m.sit_mode === "visits") return "pet_visits";
	}
	return "help";
}
var MONTHS = [
	"janvier",
	"février",
	"mars",
	"avril",
	"mai",
	"juin",
	"juillet",
	"août",
	"septembre",
	"octobre",
	"novembre",
	"décembre"
];
var DAY = 864e5;
var frDay = (day) => {
	const d = calendarDate(day);
	return `${d.getDate() === 1 ? "1er" : d.getDate()} ${MONTHS[d.getMonth()]}`;
};
var plural = (n, one, many) => n > 1 ? many : one;
var answersPart = (n) => n === null ? "." : n === 0 ? ", aucune réponse." : `, ${n} ${plural(n, "réponse en attente", "réponses en attente")}.`;
/**
* Phrase et rang d'un besoin ouvert. responses null = réponses non lues
* (la phrase n'en dit rien). Un besoin non ouvert n'a pas d'urgence.
*/
function missionUrgency(m, responses, now = /* @__PURE__ */ new Date()) {
	if (m.status !== "open") return null;
	const toStart = m.date_needed ? daysUntil(m.date_needed, now) : null;
	const toEnd = m.end_date ? daysUntil(m.end_date, now) : null;
	if (toEnd !== null && toEnd < 0) return {
		key: "past",
		rank: 1,
		tone: "late",
		daysToStart: toStart,
		phrase: `Date de fin passée le ${frDay(m.end_date)}, besoin encore ouvert.`
	};
	if (toStart !== null && toStart <= 0) return {
		key: "started",
		rank: 0,
		tone: "urgent",
		daysToStart: toStart,
		phrase: `${toStart === 0 ? "Commence aujourd'hui" : `Commencé le ${frDay(m.date_needed)}`}${answersPart(responses)}`
	};
	if (toStart !== null && toStart <= 14) {
		const head = toStart === 1 ? "Départ demain" : `Départ dans ${toStart} jours`;
		return {
			key: "soon",
			rank: 1,
			tone: toStart <= 7 ? "urgent" : "late",
			daysToStart: toStart,
			phrase: `${head}${answersPart(responses)}`
		};
	}
	if (responses === 0) {
		const days = m.created_at ? Math.max(0, Math.floor((now.getTime() - Date.parse(m.created_at)) / DAY)) : 0;
		const when = toStart !== null ? `Départ dans ${toStart} jours, aucune réponse.` : `Aucune réponse en ${days} ${plural(days, "jour", "jours")}.`;
		return {
			key: "no_answer",
			rank: 2,
			tone: days > 2 ? "late" : "normal",
			daysToStart: toStart,
			phrase: when
		};
	}
	if (responses === null) return {
		key: "answered",
		rank: 3,
		tone: "normal",
		daysToStart: toStart,
		phrase: toStart !== null ? `Départ dans ${toStart} jours.` : "Besoin ouvert."
	};
	return {
		key: "answered",
		rank: 3,
		tone: "good",
		daysToStart: toStart,
		phrase: `${responses} ${plural(responses, "réponse", "réponses")}, à suivre par l'auteur.`
	};
}
function compareMissionUrgency(a, b) {
	if (!a || !b) return a ? -1 : b ? 1 : 0;
	if (a.rank !== b.rank) return a.rank - b.rank;
	return (a.daysToStart ?? 9999) - (b.daysToStart ?? 9999);
}
var MISSION_GESTURE_LABEL = {
	propose_sit: "Proposer une annonce de garde",
	show_sits: "Lui montrer les gardes proches",
	broadcast: "Diffuser",
	rebroadcast: "Relancer la diffusion"
};
/** Le geste conseillé, dans l'ordre de la doctrine. */
function missionGesture(g, now = /* @__PURE__ */ new Date()) {
	if (g.status !== "open") return "write";
	if (g.kind === "helper_offer") return "show_sits";
	if (g.kind === "home_sit") return "propose_sit";
	if (ownerAbsentDays(g.authorLastSeenAt, now.getTime()) !== null && (g.responses ?? 0) > 0) return "notify_responders";
	if (!g.blocked && g.notified === 0) return "broadcast";
	if (!g.blocked && g.responses === 0 && (g.notified ?? 0) > 0) return "rebroadcast";
	return "write";
}
/** Compteurs en tête de page (filtres). */
var MISSION_COUNTERS = [
	{
		filter: "m_soon",
		label: "Commencés ou départ sous 14 jours"
	},
	{
		filter: "m_no_answer",
		label: "Aucune réponse"
	},
	{
		filter: "m_author_away",
		label: "Auteur absent depuis plus de 14 jours"
	},
	{
		filter: "m_to_orient",
		label: "À orienter : garde ou offre d'aide"
	}
];
function matchesMissionCounter(filter, m, responses, authorLastSeenAt, now = /* @__PURE__ */ new Date()) {
	if (m.status !== "open") return false;
	const u = missionUrgency(m, responses, now);
	switch (filter) {
		case "m_soon": return !!u && (u.key === "started" || u.key === "soon");
		case "m_no_answer": return responses === 0;
		case "m_author_away": return ownerAbsentDays(authorLastSeenAt, now.getTime()) !== null;
		case "m_to_orient": {
			const k = missionKind(m);
			return k === "home_sit" || k === "helper_offer";
		}
	}
}
function resolveStatusBadge(m) {
	const sx = missionSituation(m);
	return {
		label: sx.label,
		variant: sx.tone,
		detail: sx.detail
	};
}
var MISSION_STATUSES = [
	"open",
	"in_progress",
	"completed",
	"cancelled"
];
/** Libellés catégories : miroir de la source unique, jamais de valeur brute anglaise. */
var categoryLabels = MISSION_CATEGORY_LABEL;
var PAGE_SIZE = 25;
var RESPONSE_CHUNK = 200;
var VIEWS_LABEL = "Vues uniques";
var moneyPattern = /(\d+\s*€|€\s*\d+|\beuros?\b|\brémunér|\brémuner|\bremuner|\bsalaire\b|\btarif\b|\bpayer\b|\bpaiement\b|\bcash\b|\bespèces?\b)/i;
/** Lot ENT-ADM1 : diffusion de l'entraide plafonnée à 30 km (15 km de préférence). */
var ENTRAIDE_MAX_RADIUS_KM = 30;
var ENTRAIDE_FIRST_RADIUS_KM = 15;
var TONE_CLASS = {
	urgent: "text-destructive",
	late: "text-warning",
	normal: "text-muted-foreground",
	good: "text-success"
};
/** Sujet du texte proposé quand l'admin écrit à l'auteur. */
function authorDraftTopic(kind, responses, urgencyKey) {
	if (kind === "home_sit") return "mission_to_sit";
	if (kind === "helper_offer") return "helper_offer";
	if (urgencyKey === "past") return "mission_date_past";
	if (responses === 0) return "mission_no_answer";
	if (responses !== null && responses > 0) return "mission_waiting";
	return null;
}
/** Lot ADM18 (lot E H1) : journal commun, résultat contrôlé. */
async function logAdminAction(action, targetId, metadata) {
	const { ok } = await logAdminAction$1({
		action,
		targetType: "small_mission",
		targetId,
		metadata
	});
	return ok;
}
var AdminSmallMissions = () => {
	const navigate = useNavigate$1();
	const [missions, setMissions] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [totalCount, setTotalCount] = (0, import_react.useState)(0);
	const [page, setPage] = (0, import_react.useState)(0);
	const [search, setSearch] = (0, import_react.useState)("");
	const [filterStatus, setFilterStatus] = (0, import_react.useState)("all");
	const [searchParams, setSearchParams] = useSearchParams();
	const tab = searchParams.get("tab") === "projets" ? "projets" : "entraide";
	const [filterCategory, setFilterCategory] = (0, import_react.useState)(() => tab === "projets" ? "projet" : "all");
	const [filterPeriod, setFilterPeriod] = (0, import_react.useState)("all");
	const [sortBy, setSortBy] = (0, import_react.useState)(() => tab === "projets" ? "created_at" : "urgency");
	const [counterFilter, setCounterFilter] = (0, import_react.useState)(null);
	const [writeTarget, setWriteTarget] = (0, import_react.useState)(null);
	const [closeMission, setCloseMission] = (0, import_react.useState)(null);
	const [closing, setClosing] = (0, import_react.useState)(false);
	const [responderPick, setResponderPick] = (0, import_react.useState)(null);
	const [respondersByMission, setRespondersByMission] = (0, import_react.useState)({});
	const isMobile = useIsMobile();
	const [sortDir, setSortDir] = (0, import_react.useState)("desc");
	const [deleteId, setDeleteId] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const [responseCounts, setResponseCounts] = (0, import_react.useState)({});
	const [responseCountsReady, setResponseCountsReady] = (0, import_react.useState)(false);
	const [missionsTruncated, setMissionsTruncated] = (0, import_react.useState)(false);
	const [archiveId, setArchiveId] = (0, import_react.useState)(null);
	const [restoreId, setRestoreId] = (0, import_react.useState)(null);
	const [proximityMission, setProximityMission] = (0, import_react.useState)(null);
	const [contactMission, setContactMission] = (0, import_react.useState)(null);
	const [contactReason, setContactReason] = (0, import_react.useState)("");
	const [contactSending, setContactSending] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [responseError, setResponseError] = (0, import_react.useState)(null);
	const [notifiedError, setNotifiedError] = (0, import_react.useState)(null);
	const [notifiedNonce, setNotifiedNonce] = (0, import_react.useState)(0);
	const [responseNonce, setResponseNonce] = (0, import_react.useState)(0);
	const { user: adminUser } = useAuth();
	const [newSince] = (0, import_react.useState)(() => adminUser?.id ? readNewsVisitSince("entraide", adminUser.id) : null);
	const [projetKpis, setProjetKpis] = (0, import_react.useState)(null);
	const [projetKpisError, setProjetKpisError] = (0, import_react.useState)(false);
	const [projetNonce, setProjetNonce] = (0, import_react.useState)(0);
	const focusMissionId = searchParams.get("mission");
	const clearFocusMission = () => {
		const next = new URLSearchParams(searchParams);
		next.delete("mission");
		setSearchParams(next, { replace: true });
	};
	const [releasingId, setReleasingId] = (0, import_react.useState)(null);
	const [notifiedCounts, setNotifiedCounts] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setNotifiedError(null);
		setNotifiedCounts(null);
		loadNotifiedCounts().then((c) => {
			if (!cancelled) setNotifiedCounts(c);
		}).catch((e) => {
			if (!cancelled) {
				setNotifiedCounts(null);
				setNotifiedError(e?.message || "lecture refusée");
			}
		});
		return () => {
			cancelled = true;
		};
	}, [notifiedNonce]);
	(0, import_react.useEffect)(() => {
		if (tab !== "projets") return;
		let cancelled = false;
		setProjetKpisError(false);
		setProjetKpis(null);
		(async () => {
			const { data, error } = await supabase.rpc("admin_projet_kpis");
			if (cancelled) return;
			if (error) {
				reportAdminReadError("Projets : indicateurs", error);
				setProjetKpisError(true);
				return;
			}
			setProjetKpis(data);
		})();
		return () => {
			cancelled = true;
		};
	}, [tab, projetNonce]);
	const switchTab = (next) => {
		setPage(0);
		setFilterCategory(next === "projets" ? "projet" : "all");
		setRenderedTab(next);
		const params = new URLSearchParams(searchParams);
		if (next === "projets") params.set("tab", "projets");
		else params.delete("tab");
		setSearchParams(params, { replace: true });
	};
	const [renderedTab, setRenderedTab] = (0, import_react.useState)(tab);
	if (renderedTab !== tab) {
		setRenderedTab(tab);
		setFilterCategory(tab === "projets" ? "projet" : "all");
		setPage(0);
	}
	const missionsSeq = (0, import_react.useRef)(createSeqGuard());
	const fetchMissions = (0, import_react.useCallback)(async () => {
		const token = missionsSeq.current.next();
		setLoading(true);
		const buildQuery = () => {
			let query = supabase.from("small_missions").select("*, poster:profiles!small_missions_user_id_fkey(first_name, last_name, avatar_url, last_seen_at)");
			if (MISSION_STATUSES.includes(filterStatus)) query = query.eq("status", filterStatus);
			if (tab === "projets") query = query.eq("category", "projet");
			else {
				query = query.neq("category", "projet");
				if (filterCategory !== "all" && filterCategory !== "projet") query = query.eq("category", filterCategory);
			}
			if (filterPeriod !== "all") {
				const days = filterPeriod === "7d" ? 7 : filterPeriod === "30d" ? 30 : 90;
				const since = (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString();
				query = query.gte("created_at", since);
			}
			const ascending = sortDir === "asc";
			if (sortBy === "response_count" || sortBy === "created_at" || sortBy === "urgency") query = query.order("created_at", { ascending: sortBy === "created_at" ? ascending : false });
			else query = query.order(sortBy, { ascending }).order("created_at", { ascending: false });
			return query.order("id", { ascending: true });
		};
		try {
			const { rows, truncated } = await fetchAllRows((from, to) => buildQuery().range(from, to));
			if (!missionsSeq.current.isCurrent(token)) return;
			setLoadError(null);
			setMissions(rows);
			setTotalCount(rows.length);
			setMissionsTruncated(truncated);
		} catch (e) {
			if (!missionsSeq.current.isCurrent(token)) return;
			setMissions([]);
			setLoadError(e?.message || "lecture refusée");
		}
		setLoading(false);
	}, [
		filterStatus,
		filterCategory,
		filterPeriod,
		sortBy,
		sortDir,
		tab
	]);
	(0, import_react.useEffect)(() => {
		fetchMissions();
	}, [fetchMissions]);
	(0, import_react.useEffect)(() => {
		setPage(0);
	}, [
		filterStatus,
		filterCategory,
		filterPeriod,
		search,
		counterFilter
	]);
	(0, import_react.useEffect)(() => {
		setResponseCountsReady(false);
		setResponseError(null);
		setResponseCounts({});
		setRespondersByMission({});
		if (loadError) return;
		if (!missions.length) {
			setResponseCounts({});
			setResponseCountsReady(true);
			return;
		}
		let cancelled = false;
		(async () => {
			const ids = missions.map((m) => m.id);
			const counts = {};
			const responders = {};
			for (let i = 0; i < ids.length; i += RESPONSE_CHUNK) {
				const chunk = ids.slice(i, i + RESPONSE_CHUNK);
				let data;
				try {
					({rows: data} = await fetchAllRows((from, to) => supabase.from("small_mission_responses").select("id, mission_id, responder_id, status").in("mission_id", chunk).order("id", { ascending: true }).range(from, to)));
				} catch (e) {
					if (!cancelled) {
						setResponseCounts({});
						setResponseError(e?.message || "lecture refusée");
					}
					return;
				}
				data.forEach((r) => {
					counts[r.mission_id] = (counts[r.mission_id] || 0) + 1;
					if (r.responder_id && (r.status === "pending" || r.status === "accepted")) (responders[r.mission_id] ||= []).push(r.responder_id);
				});
			}
			if (!cancelled) {
				setResponseCounts(counts);
				setRespondersByMission(responders);
				setResponseCountsReady(true);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		missions,
		responseNonce,
		loadError
	]);
	const filtered = (0, import_react.useMemo)(() => {
		let list = missions;
		if (focusMissionId) return list.filter((m) => m.id === focusMissionId);
		if (search) {
			const s = search.toLowerCase();
			list = list.filter((m) => m.title?.toLowerCase().includes(s) || m.city?.toLowerCase().includes(s) || m.poster?.first_name?.toLowerCase().includes(s));
		}
		if (filterStatus === "no_response") list = responseCountsReady && !responseError ? list.filter((m) => !responseCounts[m.id]) : [];
		if (counterFilter) {
			const ready = responseCountsReady && !responseError;
			list = list.filter((m) => matchesMissionCounter(counterFilter, m, ready ? responseCounts[m.id] || 0 : null, m.poster?.last_seen_at));
		}
		if (sortBy === "response_count") list = [...list].sort((a, b) => {
			const d = (responseCounts[b.id] || 0) - (responseCounts[a.id] || 0);
			return sortDir === "asc" ? -d : d;
		});
		if (sortBy === "urgency") {
			const ready = responseCountsReady && !responseError;
			const urg = new Map(list.map((m) => [m.id, missionUrgency(m, ready ? responseCounts[m.id] || 0 : null)]));
			list = [...list].sort((a, b) => compareMissionUrgency(urg.get(a.id) ?? null, urg.get(b.id) ?? null));
		}
		return list;
	}, [
		missions,
		search,
		sortBy,
		sortDir,
		responseCounts,
		filterStatus,
		responseCountsReady,
		responseError,
		focusMissionId,
		counterFilter
	]);
	const paginated = (0, import_react.useMemo)(() => filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [filtered, page]);
	const pendingProjets = (0, import_react.useMemo)(() => missions.filter((m) => m.category === "projet" && m.notify_after && new Date(m.notify_after).getTime() > Date.now()), [missions]);
	const releaseProjet = async (id) => {
		setReleasingId(id);
		const { error } = await supabase.rpc("admin_release_projet", { _mission_id: id });
		setReleasingId(null);
		if (error) {
			toast.error("Diffusion impossible");
			return;
		}
		if (await logAdminAction("release_projet", id)) toast.success("Projet diffusé");
		else toast.warning("Projet diffusé, journal à compléter.");
		fetchMissions();
	};
	const suspectMissions = (0, import_react.useMemo)(() => filtered.filter((m) => (m.status === "open" || m.status === "in_progress") && (moneyPattern.test(m.description || "") || moneyPattern.test(m.exchange_offer || ""))), [filtered]);
	const toggleSort = (key) => {
		if (sortBy === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
		else {
			setSortBy(key);
			setSortDir("desc");
		}
	};
	const handleArchive = async () => {
		if (!archiveId) return;
		const id = archiveId;
		const { data: { user } } = await supabase.auth.getUser();
		const current = missions.find((m) => m.id === id);
		const { error } = await supabase.from("small_missions").update({
			status_before_hidden: current?.status && current.status !== "cancelled" ? current.status : null,
			status: "cancelled",
			hidden_by: user?.id ?? null,
			hidden_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id);
		if (error) {
			toast.error(`Masquage impossible : ${error.message}`);
			return;
		}
		await logAdminAction("small_mission_hide", id);
		toast.success("Mission masquée");
		setArchiveId(null);
		fetchMissions();
	};
	const handleRestore = async () => {
		if (!restoreId) return;
		const id = restoreId;
		const { error } = await supabase.from("small_missions").update({
			status: missions.find((m) => m.id === id)?.status_before_hidden || "open",
			status_before_hidden: null,
			hidden_by: null,
			hidden_at: null
		}).eq("id", id);
		if (error) {
			toast.error(`Restauration impossible : ${error.message}`);
			return;
		}
		await logAdminAction("small_mission_restore", id);
		toast.success("Mission restaurée");
		setRestoreId(null);
		fetchMissions();
	};
	/** Lot ENT-ADM1 : l'équipe clôt un besoin resté ouvert (close_reason manual_admin). */
	const handleClose = async () => {
		if (!closeMission) return;
		const id = closeMission.id;
		setClosing(true);
		const { error } = await supabase.from("small_missions").update({
			status: "completed",
			close_reason: "manual_admin",
			closed_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id);
		setClosing(false);
		if (error) {
			toast.error(`Clôture impossible : ${error.message}`);
			return;
		}
		if (await logAdminAction("small_mission_close", id)) toast.success("Besoin clos");
		else toast.warning("Besoin clos, journal à compléter.");
		setCloseMission(null);
		fetchMissions();
	};
	/** Écrire à l'auteur, avec le texte prêt quand la situation en appelle un. */
	const writeToAuthor = (m, topic) => {
		if (!m.user_id) return;
		const name = m.poster?.first_name || "";
		const drafts = topic ? memberMessageDrafts(topic, {
			name,
			city: m.city,
			missionTitle: m.title
		}) : void 0;
		setWriteTarget({
			userId: m.user_id,
			userName: `${m.poster?.first_name || ""} ${m.poster?.last_name || ""}`.trim() || "l'auteur",
			drafts,
			context: {
				lines: [`Besoin : « ${m.title} »${m.city ? `, ${m.city}` : ""}.`],
				link: {
					label: "Voir la publication",
					to: `/petites-missions/${m.slug || m.id}`
				}
			}
		});
	};
	/** Lot ENT-ADM1 : auteur absent, la personne qui a répondu reçoit un mot. */
	const openResponders = async (m) => {
		const ids = respondersByMission[m.id] || [];
		if (!ids.length) return;
		const { data, error } = await supabase.from("profiles").select("id, first_name, last_name").in("id", ids);
		if (error) {
			reportAdminReadError("Entraide : personnes qui ont répondu", error);
			toast.error("Lecture des personnes qui ont répondu impossible");
			return;
		}
		const byId = new Map((data || []).map((p) => [p.id, p]));
		setResponderPick({
			mission: m,
			people: ids.map((id) => {
				const p = byId.get(id);
				return {
					id,
					name: `${p?.first_name || ""} ${p?.last_name || ""}`.trim() || "Membre"
				};
			})
		});
	};
	const writeToResponder = (m, person) => {
		const first = person.name.split(" ")[0];
		setResponderPick(null);
		setWriteTarget({
			userId: person.id,
			userName: person.name,
			drafts: memberMessageDrafts("responder_author_away", {
				name: first,
				ownerName: m.poster?.first_name,
				missionTitle: m.title
			}),
			context: {
				lines: [`A répondu à « ${m.title} ».`, "Auteur absent depuis plus de 14 jours."],
				link: {
					label: "Voir la publication",
					to: `/petites-missions/${m.slug || m.id}`
				}
			}
		});
	};
	const handleDelete = async () => {
		if (!deleteId) return;
		setDeleting(true);
		const id = deleteId;
		const { data, error } = await supabase.functions.invoke("admin-delete-small-mission", { body: { missionId: id } });
		setDeleting(false);
		if (error || !data?.success) {
			const msg = data?.error || error?.message || "Suppression impossible";
			toast.error(msg);
			return;
		}
		toast.success(`Mission supprimée (${data.responses_deleted ?? 0} réponse${(data.responses_deleted ?? 0) > 1 ? "s" : ""} nettoyée${(data.responses_deleted ?? 0) > 1 ? "s" : ""})`);
		setDeleteId(null);
		fetchMissions();
	};
	const openContact = (mission) => {
		setContactMission(mission);
		setContactReason("");
	};
	const handleContactConfirm = async () => {
		if (!contactMission) return;
		setContactSending(true);
		const mission = contactMission;
		const reason = contactReason.trim();
		const content = `Bonjour, l'équipe Guardiens vous écrit au sujet de votre demande « ${mission.title || "d'entraide"} ».\n\n${reason}`;
		const { error } = await supabase.rpc("admin_send_message_to_user", {
			p_target_user_id: mission.user_id,
			p_content: content
		});
		setContactSending(false);
		if (error) {
			await logAdminMessageFailure(mission.user_id, content, error.message);
			toast.error(`Envoi impossible : ${error.message}`);
			return;
		}
		toast.success("Message envoyé à l'auteur dans sa messagerie");
		setContactMission(null);
		setContactReason("");
	};
	const exportCsv = () => {
		if (!responseCountsReady || responseError) return;
		const csv = buildCsv([
			"Titre",
			"Auteur",
			"Catégorie",
			"Ville",
			"Date",
			"Statut",
			"Notifiés",
			"Réponses",
			VIEWS_LABEL
		], filtered.map((m) => [
			m.title,
			`${m.poster?.first_name || ""} ${m.poster?.last_name || ""}`.trim(),
			categoryLabels[m.category] || missionCategoryLabel(m.category),
			m.city || "",
			format(new Date(m.created_at), "yyyy-MM-dd"),
			resolveStatusBadge(m).label,
			notifiedCounts ? String(notifiedCounts[m.id] || 0) : "",
			responseError ? "" : String(responseCounts[m.id] || 0),
			String(m.view_count ?? 0)
		]));
		downloadCsv(csv, `${tab === "projets" ? "projets" : "entraide"}-${format(/* @__PURE__ */ new Date(), "yyyy-MM-dd")}.csv`);
	};
	const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
	const listOk = !loading && !loadError;
	const shownKpis = {
		total: listOk ? filtered.length : null,
		open: listOk ? filtered.filter((m) => m.status === "open").length : null,
		views: filtered.reduce((a, m) => a + (m.view_count || 0), 0),
		responses: !listOk || responseError || !responseCountsReady ? null : filtered.reduce((a, m) => a + (responseCounts[m.id] || 0), 0),
		noResponse: !listOk || responseError || !responseCountsReady ? null : filtered.filter((m) => m.status === "open" && !responseCounts[m.id]).length,
		notified: listOk && notifiedCounts ? filtered.reduce((a, m) => a + (notifiedCounts[m.id] || 0), 0) : null,
		zeroReach: listOk && notifiedCounts ? filtered.filter((m) => !notifiedCounts[m.id]).length : null
	};
	const anyError = !!(loadError || responseError || notifiedError);
	const kpiValue = (v) => v === null ? anyError ? "Indisponible" : "…" : v.toLocaleString("fr-FR");
	const countersReady = listOk && responseCountsReady && !responseError;
	const counterValues = Object.fromEntries(MISSION_COUNTERS.map((c) => [c.filter, countersReady ? missions.filter((m) => matchesMissionCounter(c.filter, m, responseCounts[m.id] || 0, m.poster?.last_seen_at)).length : null]));
	const rowFacts = (m) => {
		const notified = notifiedCounts ? notifiedCounts[m.id] || 0 : null;
		const blocked = proximityBlockReason(m);
		const responses = responseError || !responseCountsReady ? null : responseCounts[m.id] || 0;
		const kind = missionKind(m);
		return {
			notified,
			blocked,
			responses,
			kind,
			urgency: missionUrgency(m, responses),
			gesture: missionGesture({
				kind,
				status: m.status,
				responses,
				notified,
				blocked: !!blocked,
				authorLastSeenAt: m.poster?.last_seen_at
			}),
			waiting: (respondersByMission[m.id] || []).length,
			isProjet: m.category === "projet"
		};
	};
	const openBroadcast = (m, relaunch = false) => setProximityMission({
		id: m.id,
		title: m.title,
		relaunch,
		projet: m.category === "projet"
	});
	/** Le geste conseillé de la ligne, puis le geste d'écriture en second. */
	const renderGesture = (m, f) => {
		const { notified, blocked, gesture } = f;
		const writeTopic = authorDraftTopic(f.kind, f.responses, f.urgency?.key);
		const first = m.poster?.first_name?.trim();
		const writeLabel = first ? `Écrire à ${first}` : "Écrire à l'auteur";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [m.status === "open" && notified === 0 && !blocked && gesture === "broadcast" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: () => setProximityMission({
				id: m.id,
				title: m.title,
				projet: m.category === "projet"
			}),
			"data-testid": "row-broadcast-mission",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-1" }),
				" ",
				MISSION_GESTURE_LABEL.broadcast
			]
		}) : gesture === "rebroadcast" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: () => openBroadcast(m, true),
			"data-testid": "row-rebroadcast-mission",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-1" }),
				" ",
				MISSION_GESTURE_LABEL.rebroadcast
			]
		}) : gesture === "propose_sit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: () => writeToAuthor(m, "mission_to_sit"),
			"data-testid": "row-propose-sit",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4 mr-1" }),
				" ",
				MISSION_GESTURE_LABEL.propose_sit
			]
		}) : gesture === "show_sits" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: () => writeToAuthor(m, "helper_offer"),
			"data-testid": "row-show-sits",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4 mr-1" }),
				" ",
				MISSION_GESTURE_LABEL.show_sits
			]
		}) : gesture === "notify_responders" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			onClick: () => openResponders(m),
			"data-testid": "row-notify-responders",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 mr-1" }),
				" ",
				f.waiting > 1 ? `Prévenir les ${f.waiting} personnes qui ont répondu` : "Prévenir la personne qui a répondu"
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "outline",
			size: "sm",
			onClick: () => navigate(`/petites-missions/${m.slug || m.id}`),
			"data-testid": "row-view-mission",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 mr-1" }), " Voir"]
		}), m.user_id && gesture !== "propose_sit" && gesture !== "show_sits" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "ghost",
			size: "sm",
			onClick: () => writeToAuthor(m, writeTopic),
			"data-testid": "row-write-author",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4 mr-1" }),
				" ",
				writeLabel
			]
		})] });
	};
	const renderMenu = (m, blocked) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "ghost",
			size: "icon",
			"aria-label": "Autres actions",
			title: "Autres actions",
			className: "h-11 w-11 md:h-9 md:w-9",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "h-4 w-4" })
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
		align: "end",
		className: "w-64",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => navigate(`/petites-missions/${m.slug || m.id}`),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4 mr-2" }), " Voir la publication"]
			}),
			m.user_id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => navigate(`/admin/users?user=${m.user_id}`),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-4 w-4 mr-2" }), " Fiche de l'auteur"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				disabled: !!blocked,
				onSelect: () => {
					if (!blocked) openBroadcast(m, (notifiedCounts?.[m.id] || 0) > 0);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Envoyer aux inscrits à proximité" }), blocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] text-muted-foreground",
						children: blocked
					})]
				})]
			}),
			m.user_id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => openContact(m),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 mr-2" }), " Message dans sa messagerie Guardiens"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
			(m.status === "open" || m.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => setCloseMission(m),
				"data-testid": "menu-close-mission",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 mr-2" }), " Clore le besoin"]
			}),
			m.status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => setArchiveId(m.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "h-4 w-4 mr-2" }), " Masquer la mission"]
			}) : m.hidden_by ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				onSelect: () => setRestoreId(m.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4 mr-2" }), " Restaurer la mission"]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
				className: "text-destructive focus:text-destructive",
				onSelect: () => setDeleteId(m.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 mr-2" }), " Supprimer la mission"]
			})
		]
	})] });
	/** Ce qu'est le besoin, en badge : seule une vraie garde se dit « C'est une garde ». */
	const kindBadge = (kind) => kind === "help" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: kind === "home_sit" || kind === "helper_offer" ? "default" : "secondary",
		className: "px-1.5 py-0 text-[10px]",
		"data-testid": "mission-kind-badge",
		children: MISSION_KIND_LABEL[kind]
	});
	const urgencyLine = (m, f, testid) => {
		if (f.urgency) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `text-xs font-medium ${TONE_CLASS[f.urgency.tone]}`,
			"data-testid": testid,
			children: f.urgency.phrase
		});
		const status = resolveStatusBadge(m);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: status.variant,
			children: status.label
		}), status.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-0.5",
			children: status.detail
		})] });
	};
	const projetFilled = projetKpis && projetKpis.closed_count > 0 ? Math.round(projetKpis.closed_filled / projetKpis.closed_count * 100) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: tab === "projets" ? "Projets" : "Entraide",
				description: tab === "projets" ? "Projets participatifs publiés par les membres." : "Demandes et offres d'entraide entre membres.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: exportCsv,
					disabled: !responseCountsReady || !!responseError || !listOk,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4 mr-2" }), " Exporter CSV"]
				})
			}),
			missionsTruncated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-warning",
				children: "Données partielles, plus de 50 000 lignes sur la période"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2",
				role: "tablist",
				children: [["entraide", "Entraide"], ["projets", "Projets"]].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": tab === key,
					onClick: () => switchTab(key),
					className: `px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors ${tab === key ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:bg-accent"}`,
					children: label
				}, key))
			}),
			tab === "projets" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					projetKpisError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
						detail: "Indicateurs des projets",
						onRetry: () => setProjetNonce((n) => n + 1)
					}),
					!projetKpisError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Projets publiés"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold tabular-nums",
										children: projetKpis ? projetKpis.published : "…"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground mt-0.5",
										children: projetKpis ? `${projetKpis.open} ouverts` : ""
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									title: "Médiane des candidatures reçues par projet",
									children: "Candidatures par projet, médiane"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-bold tabular-nums",
									children: projetKpis?.median_responses != null ? Number(projetKpis.median_responses).toFixed(1) : "·"
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Délai jusqu'à la première candidature, médiane"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-bold tabular-nums",
									children: projetKpis?.median_days_first_response != null ? `${Number(projetKpis.median_days_first_response).toFixed(1)} j` : "·"
								})]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										title: "Projets clôturés avec au moins une candidature acceptée",
										children: "Taux de projets pourvus"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold tabular-nums",
										children: projetFilled != null ? `${projetFilled}%` : projetKpis ? "·" : "…"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground mt-0.5",
										children: projetKpis ? `${projetKpis.closed_filled} sur ${projetKpis.closed_count} clôturés` : ""
									})
								]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "border-primary/40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										title: "Membres ayant candidaté à une garde et à un projet",
										children: "Gardes et projets, mêmes membres"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold tabular-nums",
										children: projetKpis ? projetKpis.cross_members : "…"
									})]
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: (projetKpis?.zero_response_14d?.length ?? 0) > 0 ? "border-warning-border bg-warning-soft" : void 0,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Projets sans candidature après 14 jours"
							}), !projetKpis ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Lecture en cours…"
							}) : (projetKpis.zero_response_14d?.length ?? 0) === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Tous les projets ouverts ont reçu au moins une candidature."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
								children: projetKpis.zero_response_14d.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-medium text-primary hover:underline text-left",
									onClick: () => navigate(`/projets/${p.slug || p.id}`),
									children: p.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground ml-2",
									children: ["publié le ", format(new Date(p.created_at), "d MMM yyyy", { locale: fr })]
								})] }, p.id))
							})]
						})
					})] }),
					pendingProjets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "p-4 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Projets en attente de diffusion aux membres. Ils sont déjà visibles sur le site."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: pendingProjets.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-sm font-medium text-primary hover:underline text-left",
										onClick: () => navigate(`/projets/${p.slug || p.id}`),
										children: p.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
										variant: "secondary",
										children: ["Diffusion le ", format(new Date(p.notify_after), "d MMM yyyy à HH:mm", { locale: fr })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmDialog, {
										trigger: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											disabled: releasingId === p.id,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), " Valider et diffuser"]
										}),
										title: `Diffuser « ${p.title} » maintenant ?`,
										description: "Les membres à proximité reçoivent le projet tout de suite, sans attendre la date prévue.",
										confirmLabel: "Diffuser",
										onConfirm: () => releaseProjet(p.id)
									})
								]
							}, p.id))
						})]
					}) })
				]
			}),
			tab === "entraide" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 xl:grid-cols-4 gap-3",
						"data-testid": "mission-counters",
						children: MISSION_COUNTERS.map((c) => {
							const v = counterValues[c.filter];
							const active = counterFilter === c.filter;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": active,
								onClick: () => setCounterFilter(active ? null : c.filter),
								className: `text-left rounded-lg border p-3 min-h-11 transition-colors ${active ? "border-primary bg-primary/5" : "bg-card hover:bg-accent"}`,
								"data-testid": `mission-counter-${c.filter}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-bold tabular-nums",
									children: v === null ? anyError ? "Indisponible" : "…" : v
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: c.label
								})]
							}, c.filter);
						})
					}),
					counterFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Filtré : ",
							MISSION_COUNTERS.find((c) => c.filter === counterFilter)?.label,
							".",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-primary hover:underline",
								onClick: () => setCounterFilter(null),
								children: "Tout afficher"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
								className: "cursor-pointer",
								children: [
									"Chiffres des ",
									filtered.length,
									" publications affichées"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mt-2",
								children: [
									{
										label: "Publications affichées",
										value: kpiValue(shownKpis.total)
									},
									{
										label: "Ouvertes",
										value: kpiValue(shownKpis.open)
									},
									{
										label: "Réponses reçues",
										value: kpiValue(shownKpis.responses)
									},
									{
										label: "Ouverts sans réponse",
										value: kpiValue(shownKpis.noResponse)
									},
									{
										label: "Personnes notifiées (somme par publication)",
										value: kpiValue(shownKpis.notified)
									},
									{
										label: "Sans envoi réussi enregistré",
										value: kpiValue(shownKpis.zeroReach)
									}
								].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: k.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-2xl font-bold tabular-nums text-foreground",
										children: k.value
									})]
								}) }, k.label))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2",
								children: [
									"Envois réussis des vagues automatiques et des campagnes de proximité, une personne comptée une fois par publication. Les envois en attente ou en échec ne sont pas comptés.",
									" ",
									listOk ? shownKpis.views.toLocaleString("fr-FR") : "Indisponible :",
									" vues uniques au total sur ces publications."
								]
							})
						]
					})
				]
			}),
			notifiedError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: `Notifiés : ${notifiedError}`,
				onRetry: () => setNotifiedNonce((n) => n + 1)
			}),
			responseError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: `Réponses : ${responseError}`,
				onRetry: () => setResponseNonce((n) => n + 1)
			}),
			loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: `Liste : ${loadError}`,
				onRetry: fetchMissions
			}),
			focusMissionId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UrlFilterNotice, {
				label: "Filtré sur un besoin",
				notFound: !loading && !loadError && filtered.length === 0,
				notFoundText: tab === "projets" ? "Ce besoin se trouve dans l'onglet Entraide, ou a été supprimé." : "Ce besoin se trouve dans l'onglet Projets, ou a été supprimé.",
				onClear: clearFocusMission
			}),
			suspectMissions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "border-warning-border bg-warning-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-3 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-5 w-5 text-warning shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm flex-1",
						children: [
							suspectMissions.length,
							" mission",
							suspectMissions.length > 1 ? "s" : "",
							" avec mention d'argent détectée",
							suspectMissions.length > 1 ? "s" : "",
							", à vérifier"
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row gap-3 flex-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Rechercher titre, ville, auteur…",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							className: "pl-9"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterStatus,
						onValueChange: setFilterStatus,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[200px]",
							"aria-label": "Situation",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toutes situations"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "open",
								children: "Ouvertes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "no_response",
								children: "Sans réponse"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "in_progress",
								children: "Personne retenue"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "completed",
								children: "Clôturées"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "cancelled",
								children: "Annulées, expirées ou masquées"
							})
						] })]
					}),
					tab === "entraide" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterCategory,
						onValueChange: setFilterCategory,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[150px]",
							"aria-label": "Catégorie",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Toutes catégories"
						}), ENTRAIDE_FILTER_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: c.key,
							children: c.label
						}, c.key))] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: filterPeriod,
						onValueChange: setFilterPeriod,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-[150px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Toute période"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "7d",
								children: "7 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "30d",
								children: "30 derniers jours"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "90d",
								children: "90 derniers jours"
							})
						] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					filtered.length,
					" mission",
					filtered.length > 1 ? "s" : "",
					" · Page ",
					page + 1,
					"/",
					totalPages
				]
			}),
			missions.length >= 5e3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Vue plafonnée à 5000 missions. Recherche et export portent sur ces missions uniquement."
			}),
			isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				"data-testid": "mission-cards",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center py-8 text-muted-foreground",
					children: "Chargement…"
				}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center py-8 text-destructive",
					children: "Indisponible"
				}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center py-8 text-muted-foreground",
					children: "Aucune mission"
				}) : paginated.map((m) => {
					const f = rowFacts(m);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						"data-testid": "mission-card",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 mb-1",
												children: [kindBadge(f.kind), isNewMission(m, newSince) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "px-1.5 py-0 text-[10px]",
													children: "Nouveau"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-medium line-clamp-2",
												children: m.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: [
													m.poster?.first_name || "Membre",
													" · ",
													m.city || "Lieu à préciser",
													" · ",
													missionDateLine(m)
												]
											}),
											(m.status === "open" || m.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerAbsenceBadge, {
												lastSeenAt: m.poster?.last_seen_at,
												className: "mt-1",
												who: "author"
											})
										]
									}), renderMenu(m, f.blocked)]
								}),
								urgencyLine(m, f, "card-urgency"),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground tabular-nums",
									children: [
										f.notified === null ? "Prévenus : lecture en cours" : `${f.notified} prévenus`,
										" · ",
										f.responses === null ? "réponses en lecture" : `${f.responses} ${f.responses > 1 ? "réponses" : "réponse"}`
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2 [&>button]:min-h-11",
									children: renderGesture(m, f)
								})
							]
						})
					}, m.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border bg-card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, {
					className: "table-fixed min-w-[1040px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("colgroup", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[28%]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[17%]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[21%]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[7%]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[7%]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("col", { className: "w-[330px]" })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Publication" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => toggleSort("created_at"),
								className: "inline-flex items-center gap-1 hover:text-foreground",
								title: "Tri par date de publication",
								children: ["Lieu et dates ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, { className: "h-3 w-3" })]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Situation" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								title: NOTIFIED_SCOPE,
								children: "Notifiés"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => toggleSort("response_count"),
								className: "inline-flex items-center gap-1 hover:text-foreground",
								children: ["Réponses ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, { className: "h-3 w-3" })]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
								className: "text-right",
								children: "Actions"
							})
						] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 6,
							className: "text-center py-8 text-muted-foreground",
							children: "Chargement…"
						}) }) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 6,
							className: "text-center py-8 text-destructive",
							children: "Indisponible"
						}) }) : filterStatus === "no_response" && (responseError || !responseCountsReady) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 6,
							className: "text-center py-8 text-muted-foreground",
							children: responseError ? "Indisponible : les réponses n'ont pas pu être lues." : "Lecture des réponses…"
						}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							colSpan: 6,
							className: "text-center py-8 text-muted-foreground",
							children: "Aucune mission"
						}) }) : paginated.map((m) => {
							const f = rowFacts(m);
							const isSuspect = moneyPattern.test(m.description || "") || moneyPattern.test(m.exchange_offer || "");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
								className: isSuspect ? "bg-warning-soft/50" : "",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-medium line-clamp-2",
												children: [isSuspect && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3 w-3 text-warning inline mr-1" }), m.title]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 mt-0.5 text-xs text-muted-foreground",
												children: [
													m.poster?.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: avatarImageUrl(m.poster.avatar_url, 20),
														className: "w-4 h-4 rounded-full object-cover",
														alt: ""
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "truncate",
														children: [
															m.poster?.first_name,
															" ",
															m.poster?.last_name
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: categoryLabels[m.category] || missionCategoryLabel(m.category) }),
													kindBadge(f.kind)
												]
											}),
											(m.status === "open" || m.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerAbsenceBadge, {
												lastSeenAt: m.poster?.last_seen_at,
												className: "mt-1",
												who: "author"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
										className: "text-sm text-muted-foreground min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "truncate",
												children: m.city || "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs",
												children: missionDateLine(m)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 text-[11px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["publiée le ", format(new Date(m.created_at), "d MMM yyyy", { locale: fr })] }), isNewMission(m, newSince) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													className: "px-1.5 py-0 text-[10px]",
													"data-testid": "row-new",
													title: "Déposé depuis votre dernière visite",
													children: "Nouveau"
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: urgencyLine(m, f, "row-urgency") }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm font-medium tabular-nums",
										children: f.notified === null ? "·" : f.notified
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-sm font-medium tabular-nums",
										children: responseError ? "Indisponible" : !responseCountsReady ? "·" : responseCounts[m.id] || 0
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
										className: "text-right",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end items-center gap-1 flex-wrap",
											children: [renderGesture(m, f), renderMenu(m, f.blocked)]
										})
									})
								]
							}, m.id);
						}) })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [PAGE_SIZE, " par page"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						disabled: page === 0,
						onClick: () => setPage((p) => Math.max(0, p - 1)),
						children: "Précédent"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						disabled: page + 1 >= totalPages,
						onClick: () => setPage((p) => p + 1),
						children: "Suivant"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!deleteId,
				onOpenChange: () => !deleting && setDeleteId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Supprimer cette mission ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Cette action est irréversible. La mission et toutes ses réponses seront supprimées." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setDeleteId(null),
						disabled: deleting,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleDelete,
						disabled: deleting,
						children: deleting ? "Suppression…" : "Supprimer"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!archiveId,
				onOpenChange: () => setArchiveId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Masquer cette mission ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "La mission sera retirée de la recherche. Vous pourrez la restaurer plus tard." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setArchiveId(null),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: handleArchive,
						children: "Masquer"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!closeMission,
				onOpenChange: (open) => {
					if (!open && !closing) setCloseMission(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
						"Clore « ",
						closeMission?.title,
						" » ?"
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Le besoin passe en « Clôturée par l'équipe » et quitte les listes du site. Les personnes qui avaient répondu reçoivent une notification « Ce besoin est clos »." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setCloseMission(null),
						disabled: closing,
						children: "Garder ouvert"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleClose,
						disabled: closing,
						"data-testid": "confirm-close-mission",
						children: closing ? "Clôture…" : "Clore le besoin"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!responderPick,
				onOpenChange: (open) => {
					if (!open) setResponderPick(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Prévenir qui a répondu" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [responderPick?.mission.poster?.first_name || "L'auteur", " est absent depuis plus de 14 jours. Chaque personne reçoit un texte prêt, à relire avant l'envoi."] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: responderPick?.people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => writeToResponder(responderPick.mission, p),
								"data-testid": "write-responder",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4 mr-1" }),
									" Écrire à ",
									p.name.split(" ")[0]
								]
							})]
						}, p.id))
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WriteToMemberDialog, {
				target: writeTarget,
				onClose: () => setWriteTarget(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!restoreId,
				onOpenChange: () => setRestoreId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Restaurer cette mission ?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "La demande retrouve son statut d'avant masquage." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setRestoreId(null),
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleRestore,
						children: "Restaurer"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!contactMission,
				onOpenChange: (open) => {
					if (!open && !contactSending) {
						setContactMission(null);
						setContactReason("");
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Contacter l'auteur" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
						"Le message part dans la messagerie de l'auteur de « ",
						contactMission?.title,
						" », qui peut vous répondre directement."
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "contact-reason",
								children: "Message à l'auteur"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "contact-reason",
								value: contactReason,
								onChange: (e) => setContactReason(e.target.value.slice(0, 500)),
								placeholder: "Ex : votre mission mentionne une rémunération, non autorisée dans l'entraide.",
								rows: 4,
								disabled: contactSending
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [contactReason.length, "/500"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
						disabled: contactSending,
						children: "Annuler"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
						onClick: handleContactConfirm,
						disabled: contactSending || !contactReason.trim(),
						children: contactSending ? "Envoi…" : "Envoyer le message"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!proximityMission,
				onOpenChange: (open) => {
					if (!open) {
						setProximityMission(null);
						setNotifiedNonce((n) => n + 1);
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Envoyer aux inscrits à proximité" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
						"Mission : ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: proximityMission?.title }),
						".",
						" ",
						proximityMission?.projet ? "Rayon pré-rempli à 15 km." : proximityMission?.relaunch ? `Relance à ${ENTRAIDE_MAX_RADIUS_KM} km, le plafond de l'entraide : seules les personnes encore jamais prévenues reçoivent le besoin.` : `Rayon pré-rempli à ${ENTRAIDE_FIRST_RADIUS_KM} km, ${ENTRAIDE_MAX_RADIUS_KM} km au plus pour l'entraide.`,
						" ",
						"Vérifiez l'aperçu, puis confirmez pour envoyer."
					] })] }), proximityMission && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProximityCampaignCard, {
						initialMissionId: proximityMission.id,
						initialRadiusKm: proximityMission.relaunch && !proximityMission.projet ? ENTRAIDE_MAX_RADIUS_KM : ENTRAIDE_FIRST_RADIUS_KM,
						maxRadiusKm: proximityMission.projet ? 500 : ENTRAIDE_MAX_RADIUS_KM,
						autoPreview: true,
						hideHeader: true
					}, proximityMission.id)]
				})
			})
		]
	});
};
/** Date de besoin ou de fin quand elle est connue. */
function missionDateLine(m) {
	const f = (d) => format(new Date(d), "d MMM yyyy", { locale: fr });
	if (m.date_needed && m.end_date) return `Du ${f(m.date_needed)} au ${f(m.end_date)}`;
	if (m.date_needed) return `Le ${f(m.date_needed)}`;
	if (m.end_date) return `Jusqu'au ${f(m.end_date)}`;
	return "Sans date de besoin";
}
//#endregion
export { AdminSmallMissions as default };
