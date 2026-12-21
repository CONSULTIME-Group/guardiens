import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ClipboardList } from "../_libs/lucide-react45.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as ShieldAlert } from "../_libs/lucide-react138.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { n as reportAdminReadError } from "./readError-XAr8jo_E.mjs";
import { g as adminLabel } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { n as ErrorState } from "./ui-Cbqex9Ey.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { n as refreshAdminBadges } from "./useAdminBadges-DmbGYpv9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminDeletionRequests-Znu_Ji51.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot ADM16 (lot B E2) : adresse d'un compte effacé, masquée à l'écran
* (« ch•••@gmail.com »). Le domaine reste lisible pour le suivi.
*/
function maskEmail(email) {
	const at = email.lastIndexOf("@");
	if (at <= 0) return "•••";
	const local = email.slice(0, at);
	return `${local.slice(0, Math.min(2, local.length))}•••${email.slice(at)}`;
}
var FunctionCallError = class extends Error {
	status;
	body;
	constructor(message, status, body) {
		super(message);
		this.status = status;
		this.body = body;
	}
};
var STATUS_LABEL = {
	pending: "En attente",
	completed: "Traitée",
	cancelled: "Annulée"
};
var SOURCE_LABEL = {
	self: "Depuis le compte",
	admin: "Saisie par l'équipe"
};
function fmt(date) {
	if (!date) return "·";
	return new Date(date).toLocaleString("fr-FR", {
		dateStyle: "short",
		timeStyle: "short"
	});
}
function fmtDay(date) {
	if (!date) return "·";
	return new Date(date).toLocaleDateString("fr-FR", { dateStyle: "short" });
}
function AdminDeletionRequests() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [admins, setAdmins] = (0, import_react.useState)({});
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [loadError, setLoadError] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [lookup, setLookup] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [target, setTarget] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		setLoading(true);
		const { data, error } = await supabase.from("account_deletion_requests").select("id, user_id, requester_email, source, status, requested_at, scheduled_deletion_at, processed_at, processed_by, notes").order("requested_at", { ascending: false }).limit(200);
		if (error) {
			reportAdminReadError("Demandes RGPD : liste", error);
			setRows([]);
			setLoadError(true);
		} else {
			setLoadError(false);
			const list = data ?? [];
			setRows(list);
			const ids = Array.from(new Set(list.map((r) => r.processed_by).filter(Boolean)));
			if (ids.length) {
				const { data: profs } = await supabase.from("profiles").select("id, first_name, last_name, email").in("id", ids);
				const map = {};
				(profs ?? []).forEach((p) => {
					map[p.id] = [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email || p.id;
				});
				setAdmins(map);
			}
		}
		setLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const callFunction = async (body) => {
		const { data, error } = await supabase.functions.invoke("admin-delete-account", { body });
		if (error) {
			let message = error.message;
			let status = null;
			let parsed = null;
			const ctx = error.context;
			if (ctx) {
				status = typeof ctx.status === "number" ? ctx.status : null;
				if (typeof ctx.json === "function") try {
					parsed = await ctx.json();
					if (parsed && typeof parsed.error === "string") message = parsed.error;
				} catch {}
			}
			throw new FunctionCallError(message, status, parsed);
		}
		return data;
	};
	const handleLookup = async () => {
		if (!email.trim()) return;
		setBusy(true);
		setLookup(null);
		try {
			const res = await callFunction({
				action: "lookup",
				email: email.trim()
			});
			setLookup(res);
			if (!res.found) toast.warning("Aucun compte ne correspond à cette adresse.");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Recherche impossible");
		} finally {
			setBusy(false);
		}
	};
	const handleRecord = async () => {
		const address = (lookup?.email ?? email).trim();
		if (!address) return;
		setBusy(true);
		try {
			const res = await callFunction({
				action: "record",
				email: address,
				notes: notes.trim() || null
			});
			const pending = {
				id: String(res.requestId ?? ""),
				requestedAt: res.requestedAt ?? null,
				scheduledDeletionAt: res.scheduledDeletionAt ?? null
			};
			setLookup((l) => l ? {
				...l,
				pendingRequest: pending
			} : l);
			toast.success(res.created ? `Demande enregistrée. À traiter avant le ${fmtDay(pending.scheduledDeletionAt)}.` : `Demande déjà enregistrée le ${fmtDay(pending.requestedAt)}. À traiter avant le ${fmtDay(pending.scheduledDeletionAt)}.`);
			await load();
			refreshAdminBadges();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
		} finally {
			setBusy(false);
		}
	};
	const openExecute = (next) => setTarget(next);
	const handleExecute = async () => {
		const current = target;
		setTarget(null);
		if (!current) return;
		setBusy(true);
		try {
			const res = await callFunction({
				action: "execute",
				email: current.email,
				notes: notes.trim() || null,
				...current.requestId ? { requestId: current.requestId } : {}
			});
			if (res.accountFound === false) toast.warning(res.suppressed ? "Aucun compte pour cette adresse. Demande enregistrée comme traitée et adresse ajoutée à la liste de blocage." : "Aucun compte pour cette adresse. Demande enregistrée comme traitée. Le blocage de l'adresse a échoué : à reprendre dans Emails.");
			else {
				const failures = Array.isArray(res.storageFailures) ? res.storageFailures.length : 0;
				const parts = ["Effacement exécuté"];
				parts.push(res.acknowledged ? "accusé de traitement envoyé" : "accusé à envoyer à la main");
				parts.push(res.suppressed ? "adresse bloquée" : "adresse à bloquer à la main");
				if (failures > 0) parts.push(`${failures} espace(s) de fichiers à purger à la main`);
				const text = parts.join(", ") + ".";
				if (res.acknowledged && res.suppressed && failures === 0) toast.success(text);
				else toast.warning(text);
			}
			setLookup(null);
			setEmail("");
			setNotes("");
			await load();
			refreshAdminBadges();
		} catch (e) {
			if (e instanceof FunctionCallError && e.status === 409) {
				toast.warning(e.body?.recorded ? "Engagements actifs. La demande est enregistrée en attente, à exécuter après la fin des gardes et candidatures." : e.message);
				await load();
				refreshAdminBadges();
			} else toast.error(e instanceof Error ? e.message : "Effacement impossible");
		} finally {
			setBusy(false);
		}
	};
	const pending = lookup?.pendingRequest ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Demandes RGPD",
				description: "Traçabilité des demandes d'effacement, y compris celles reçues par email. Une demande enregistrée garde sa date de réception et son échéance d'un mois. Chaque exécution anonymise le compte, envoie un accusé de traitement et bloque l'adresse."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Traiter une demande reçue par email"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						placeholder: "adresse@exemple.fr",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						className: "sm:max-w-sm",
						"aria-label": "Adresse email du demandeur"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleLookup,
						disabled: busy || !email.trim(),
						variant: "secondary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "mr-2 h-4 w-4" }), "Rechercher le compte"]
					})]
				}), lookup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-muted/40 p-4 space-y-2 text-sm",
					children: [
						lookup.found ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium text-foreground",
								children: ["Compte trouvé : ", [lookup.firstName, lookup.lastName].filter(Boolean).join(" ") || lookup.email]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: ["Identifiant : ", lookup.userId]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "text-muted-foreground space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Gardes confirmées : ", lookup.confirmedSits] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Candidatures en attente : ", lookup.pendingApplications] })]
							}),
							lookup.blocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-start gap-2 text-destructive",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), "Engagements actifs détectés. Enregistrez la demande dès aujourd'hui : l'effacement s'exécute une fois ces gardes ou candidatures finalisées ou annulées."]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Aucun compte ne correspond à cette adresse. L'exécution enregistrera tout de même la demande comme traitée et ajoutera l'adresse à la liste de blocage."
						}),
						pending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-foreground",
							"data-testid": "pending-request",
							children: [
								"Demande enregistrée le ",
								fmtDay(pending.requestedAt),
								", à traiter avant le",
								" ",
								fmtDay(pending.scheduledDeletionAt),
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							placeholder: "Notes de conformité (canal de la demande, pièce justificative, référence)",
							value: notes,
							onChange: (e) => setNotes(e.target.value),
							rows: 2
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-2 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: lookup.found && lookup.blocked ? "default" : "secondary",
								disabled: busy || Boolean(pending),
								onClick: handleRecord,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "mr-2 h-4 w-4" }), "Enregistrer la demande"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "destructive",
								disabled: busy || lookup.found && lookup.blocked,
								onClick: () => openExecute({
									email: (lookup.email ?? email).trim(),
									requestId: pending?.id ?? null
								}),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "mr-2 h-4 w-4" }), "Exécuter l'effacement"]
							})]
						})
					]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex-row items-center justify-between space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Historique des demandes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => void load(),
					disabled: loading,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Rafraîchir"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: [
					0,
					1,
					2
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full" }, i))
			}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				detail: "Les demandes n'ont pas pu être lues.",
				onRetry: () => void load()
			}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucune demande enregistrée."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Demandeur" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Origine" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Demandée le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "À traiter avant" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Traitée le" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Traitée par" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Notes" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: r.status === "completed" ? "secondary" : "outline",
						children: STATUS_LABEL[r.status] ?? adminLabel(r.status)
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm",
						children: r.requester_email ? r.status === "completed" ? maskEmail(r.requester_email) : r.requester_email : r.user_id ? r.user_id : "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: SOURCE_LABEL[r.source] ?? adminLabel(r.source)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: fmt(r.requested_at)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: r.status === "pending" ? fmtDay(r.scheduled_deletion_at) : "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: fmt(r.processed_at)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-sm text-muted-foreground",
						children: r.processed_by ? admins[r.processed_by] ?? r.processed_by : "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "max-w-[220px] truncate text-sm text-muted-foreground",
						title: r.notes ?? "",
						children: r.notes ?? "·"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.status === "pending" && r.requester_email ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: busy,
						"aria-label": `Exécuter la demande de ${r.requester_email}`,
						onClick: () => openExecute({
							email: r.requester_email,
							requestId: r.id
						}),
						children: "Exécuter"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-muted-foreground",
						children: "·"
					}) })
				] }, r.id)) })] })
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: target !== null,
				onOpenChange: (o) => {
					if (!o) setTarget(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Confirmer l'effacement définitif" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"Cette action anonymise définitivement le compte associé à ",
					target?.email,
					" et supprime ses fichiers. Un accusé de traitement est envoyé au demandeur et son adresse est ajoutée à la liste de blocage. Avec une garde ou une candidature en cours, la demande reste enregistrée en attente. L'opération est irréversible."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: handleExecute,
					children: "Exécuter l'effacement"
				})] })] })
			})
		]
	});
}
//#endregion
export { AdminDeletionRequests as default };
