import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WriteToMemberDialog-S5iPR8-R.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function isSafeLinkUrl(url) {
	if (!url || url.length > 500) return false;
	try {
		return new URL(url).protocol === "https:";
	} catch {
		return false;
	}
}
/**
* Lot ADM9 : lien de l'email « Écrire à ce membre ».
*
* Même règle que le serveur (supabase/functions/_shared/admin-personal-message.ts) :
* un lien entier (libellé et adresse https) ou aucun lien. La boîte préremplit
* l'adresse de l'annonce avec le libellé SIT_LINK_LABEL, l'envoi part donc tel quel.
*/
var SIT_LINK_LABEL = "Voir l'annonce";
var sitLinkUrl = (sitId) => `https://guardiens.fr/sits/${sitId}`;
/** Lien prérempli à l'ouverture : celui de l'annonce, sinon aucun. */
function prefilledLink(sitId) {
	return sitId ? {
		linkLabel: SIT_LINK_LABEL,
		linkUrl: sitLinkUrl(sitId)
	} : {
		linkLabel: "",
		linkUrl: ""
	};
}
/** Contrôle du lien, messages identiques à ceux du serveur. */
function checkLink(linkLabel, linkUrl) {
	const label = linkLabel.trim();
	const url = linkUrl.trim();
	if (!label && !url) return {
		ok: true,
		link: null
	};
	if (!label || !url) return {
		ok: false,
		error: "Le lien demande un libellé et une adresse."
	};
	if (label.length > 60) return {
		ok: false,
		error: `Le libellé dépasse 60 caractères.`
	};
	if (!isSafeLinkUrl(url)) return {
		ok: false,
		error: "L'adresse du lien doit commencer par https://."
	};
	return {
		ok: true,
		link: {
			linkLabel: label,
			linkUrl: url
		}
	};
}
/**
* « Écrire à ce membre » : email personnel signé « Jérémie, Guardiens »,
* aperçu du rendu réel (serveur) puis envoi. Le contrôle admin est fait
* par la fonction serveur admin-personal-message.
*/
var WriteToMemberDialog = ({ target, onClose, onSent }) => {
	const [subject, setSubject] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [linkLabel, setLinkLabel] = (0, import_react.useState)("");
	const [linkUrl, setLinkUrl] = (0, import_react.useState)("");
	const [previewHtml, setPreviewHtml] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [requestId, setRequestId] = (0, import_react.useState)(() => crypto.randomUUID());
	const [channel, setChannel] = (0, import_react.useState)("email");
	const [version, setVersion] = (0, import_react.useState)(0);
	const qc = useQueryClient();
	const versions = target?.drafts?.length ? target.drafts : target?.draft ? [target.draft] : [];
	const nextVersion = () => {
		if (versions.length < 2) return;
		const i = (version + 1) % versions.length;
		setVersion(i);
		setSubject(versions[i].subject);
		setBody(versions[i].body);
		setPreviewHtml(null);
	};
	/** Lot VE-2 : la ligne quitte la liste dès que le message est parti. */
	const closeSignals = async () => {
		const ids = target?.signalIds ?? [];
		if (ids.length === 0) return;
		const { data: { user } } = await supabase.auth.getUser();
		const { error } = await supabase.from("admin_signals").update({
			resolved_at: (/* @__PURE__ */ new Date()).toISOString(),
			action_taken: "member_written",
			admin_id: user?.id ?? null
		}).in("id", ids);
		if (error) toast.error("Message parti, mais la ligne reste dans la liste : classez-la à la main.");
		qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });
	};
	const handleSendMessage = async () => {
		if (!target) return;
		setBusy(true);
		const { error } = await supabase.rpc("admin_send_message_to_user", {
			p_target_user_id: target.userId,
			p_content: body.trim()
		});
		setBusy(false);
		if (error) {
			toast.error(error.message || "Envoi non effectué.");
			return;
		}
		toast.success(`Message envoyé à ${target.userName}.`);
		await closeSignals();
		onSent?.();
		onClose();
	};
	(0, import_react.useEffect)(() => {
		if (target) {
			const first = target.drafts?.[0] ?? target.draft;
			setSubject(first?.subject ?? "");
			setBody(first?.body ?? "");
			setChannel(target.channel ?? "email");
			setVersion(0);
			const link = target.link ?? prefilledLink(target.sitId);
			setLinkLabel(link.linkLabel);
			setLinkUrl(link.linkUrl);
			setPreviewHtml(null);
			setRequestId(crypto.randomUUID());
		}
	}, [target]);
	const linkCheck = checkLink(linkLabel, linkUrl);
	const payload = (mode) => ({
		mode,
		recipientUserId: target?.userId,
		subject,
		body,
		...linkCheck.ok && linkCheck.link ? linkCheck.link : {},
		...target?.sitId ? { sitId: target.sitId } : {},
		requestId
	});
	const call = async (mode) => {
		setBusy(true);
		const { data, error } = await supabase.functions.invoke("admin-personal-message", { body: payload(mode) });
		setBusy(false);
		if (error) {
			let details = error.message;
			try {
				const ctx = error.context;
				if (ctx) details = (await ctx.json()).error ?? details;
			} catch {}
			toast.error(details);
			return null;
		}
		return data;
	};
	const handlePreview = async () => {
		const data = await call("preview");
		if (data?.html) setPreviewHtml(String(data.html));
	};
	const handleSend = async () => {
		const data = await call("send");
		if (!data) return;
		if (data.sent) {
			toast.success(`Email envoyé à ${target?.userName}.`);
			await closeSignals();
			onSent?.();
			onClose();
		} else if (data.deferred) {
			toast.message("Envoi programmé plus tard par la file d'envoi.");
			await closeSignals();
			onSent?.();
			onClose();
		} else toast.error(String(data.reason ?? "Envoi non effectué."));
	};
	const byMessage = channel === "message";
	const canSubmit = byMessage ? body.trim().length > 0 && !busy : subject.trim().length > 0 && body.trim().length > 0 && linkCheck.ok && !busy;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: !!target,
		onOpenChange: (o) => !o && !busy && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl max-h-[90vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Écrire à ", target?.userName] }) }),
				previewHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					title: "Aperçu de l'email",
					srcDoc: previewHtml,
					sandbox: "",
					className: "w-full h-[60vh] rounded-md border border-border bg-background"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						target?.context && target.context.lines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted/60 px-4 py-3 text-sm text-foreground",
							"data-testid": "wtm-context",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground",
									children: "Ce qui s'est passé"
								}),
								target.context.lines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5",
									children: l
								}, i)),
								target.context.link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: target.context.link.to,
									className: "mt-1 inline-flex min-h-11 items-center text-[13px] font-semibold text-primary underline underline-offset-2",
									children: target.context.link.label
								})
							]
						}),
						target?.channel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							role: "group",
							"aria-label": "Canal d'envoi",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted-foreground",
									children: "Envoyer par"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									className: "min-h-11 rounded-full",
									variant: byMessage ? "default" : "outline",
									"aria-pressed": byMessage,
									onClick: () => setChannel("message"),
									children: "Messagerie Guardiens"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									className: "min-h-11 rounded-full",
									variant: byMessage ? "outline" : "default",
									"aria-pressed": !byMessage,
									onClick: () => setChannel("email"),
									children: "Email signé Jérémie"
								})
							]
						}),
						!byMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "wtm-subject",
								children: "Objet"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "wtm-subject",
								value: subject,
								maxLength: 200,
								onChange: (e) => setSubject(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "wtm-body",
									children: target?.drafts?.length ? "Votre message, prêt à relire" : "Texte (une ligne vide sépare deux paragraphes)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "wtm-body",
									rows: 12,
									value: body,
									maxLength: 5e3,
									onChange: (e) => setBody(e.target.value)
								}),
								versions.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									className: "min-h-11 rounded-full",
									onClick: nextVersion,
									"data-testid": "wtm-next-version",
									children: [
										"Autre version (",
										version + 1,
										" sur ",
										versions.length,
										")"
									]
								})
							]
						}),
						!byMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "wtm-label",
									children: "Libellé du lien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "wtm-label",
									value: linkLabel,
									maxLength: 60,
									onChange: (e) => setLinkLabel(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "wtm-url",
									children: "Adresse du lien"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "wtm-url",
									value: linkUrl,
									placeholder: "https://guardiens.fr/...",
									onChange: (e) => setLinkUrl(e.target.value)
								})]
							})]
						}), linkCheck.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Lien facultatif : remplissez les deux champs, ou videz les deux."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							"data-testid": "wtm-link-error",
							className: "text-xs text-destructive",
							children: linkCheck.error
						})] }),
						target?.signalIds && target.signalIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "À l'envoi, la ligne quitte la liste."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, {
					className: "gap-2",
					children: previewHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => setPreviewHtml(null),
						disabled: busy,
						children: "Modifier"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleSend,
						disabled: !canSubmit,
						children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Envoyer"]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onClose,
						disabled: busy,
						children: "Annuler"
					}), byMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handleSendMessage,
						disabled: !canSubmit,
						children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Envoyer"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: handlePreview,
						disabled: !canSubmit,
						children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), "Aperçu"]
					})] })
				})
			]
		})
	});
};
//#endregion
export { WriteToMemberDialog as t };
