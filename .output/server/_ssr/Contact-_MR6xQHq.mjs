import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { r as PublicHeader } from "./PublicHeader-LdIbaFps.mjs";
import { n as SOCIAL_LINKS, r as SocialIcon, t as PublicFooter } from "./PublicFooter-D6iW-Xt0.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as normalizeContactMessage } from "./normalize-contact-message-Cej_CuWn.mjs";
import { a as stringType, i as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Contact-_MR6xQHq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"contact\":{\"meta_title\":\"Contact, Guardiens\",\"meta_description\":\"Contactez l'équipe Guardiens pour toute question sur le house-sitting de proximité.\",\"title\":\"Contact\",\"intro\":\"Une question, une suggestion ou besoin d'aide ? N'hésitez pas à nous contacter.\",\"email\":\"Email\",\"location\":\"Localisation\",\"location_value\":\"Lyon, France\",\"social_title\":\"Suivez Guardiens\",\"social_intro\":\"Les nouvelles annonces, les coups de main du moment et la vie du réseau, près de chez vous.\",\"sent_title\":\"Message envoyé !\",\"sent_body\":\"Merci pour votre message. Nous vous répondrons dans les plus brefs délais.\",\"send_another\":\"Envoyer un autre message\",\"form_title\":\"Écrivez-nous\",\"name\":\"Nom *\",\"name_placeholder\":\"Votre nom\",\"email_label\":\"Email *\",\"email_placeholder\":\"votre@email.fr\",\"subject\":\"Sujet *\",\"subject_placeholder\":\"De quoi s'agit-il ?\",\"message\":\"Message *\",\"message_placeholder\":\"Votre message…\",\"sending\":\"Envoi…\",\"send\":\"Envoyer\",\"socials\":\"Réseaux sociaux\",\"error_send\":\"Erreur lors de l'envoi. Réessayez.\",\"success\":\"Message envoyé !\",\"errors\":{\"name_required\":\"Veuillez entrer votre nom\",\"name_max\":\"100 caractères max\",\"email_invalid\":\"Adresse email invalide\",\"email_max\":\"200 caractères max\",\"subject_required\":\"Veuillez entrer un sujet\",\"subject_max\":\"200 caractères max\",\"message_min\":\"Minimum 10 caractères\",\"message_max\":\"Votre message dépasse 5 000 caractères.\"}}}"), true, true);
var MESSAGE_MAX = 5e3;
var Contact = () => {
	const { t } = useTranslation();
	useNavigate$1();
	const [searchParams] = useSearchParams();
	const associationSlug = searchParams.get("association");
	const fromAssociations = searchParams.get("sujet") === "association";
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		email: "",
		subject: fromAssociations ? "Présenter une association" : "",
		message: fromAssociations ? `Bonjour, je souhaite présenter l'association : ${associationSlug ?? ""}`.trimEnd() : ""
	});
	const [errors, setErrors] = (0, import_react.useState)({});
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const contactSchema = objectType({
		name: stringType().trim().min(1, t("contact.errors.name_required")).max(100, t("contact.errors.name_max")),
		email: stringType().trim().email(t("contact.errors.email_invalid")).max(200, t("contact.errors.email_max")),
		subject: stringType().trim().min(1, t("contact.errors.subject_required")).max(200, t("contact.errors.subject_max")),
		message: stringType().trim().min(10, t("contact.errors.message_min")).max(MESSAGE_MAX, t("contact.errors.message_max"))
	});
	const messageLength = normalizeContactMessage(form.message).length;
	const handleChange = (field, value) => {
		setForm((prev) => ({
			...prev,
			[field]: value
		}));
		if (errors[field]) setErrors((prev) => ({
			...prev,
			[field]: ""
		}));
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setErrors({});
		const result = contactSchema.safeParse({
			...form,
			message: normalizeContactMessage(form.message)
		});
		if (!result.success) {
			const fieldErrors = {};
			result.error.issues.forEach((i) => {
				fieldErrors[i.path[0]] = i.message;
			});
			setErrors(fieldErrors);
			return;
		}
		setSending(true);
		const { error } = await supabase.from("contact_messages").insert({
			name: result.data.name,
			email: result.data.email,
			subject: result.data.subject,
			message: result.data.message
		});
		setSending(false);
		if (error) {
			toast.error(t("contact.error_send"));
			return;
		}
		setSent(true);
		toast.success(t("contact.success"));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: t("contact.meta_title"),
				description: t("contact.meta_description"),
				path: "/contact"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				className: "px-6 md:px-12 py-8 md:py-16 max-w-3xl mx-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl md:text-4xl font-bold mb-5 md:mb-8",
					children: t("contact.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-8 text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg",
							children: t("contact.intro")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid sm:grid-cols-2 gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-card rounded-xl p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-6 w-6 text-primary mb-3" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-heading font-semibold text-foreground mb-2",
										children: t("contact.email")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "mailto:contact@guardiens.fr",
										className: "text-primary hover:underline",
										children: "contact@guardiens.fr"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-card rounded-xl p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-6 w-6 text-primary mb-3" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-heading font-semibold text-foreground mb-2",
										children: t("contact.location")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("contact.location_value") })
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card rounded-xl p-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading font-semibold text-foreground mb-2",
									children: t("contact.social_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-4",
									children: t("contact.social_intro")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "flex flex-wrap gap-3",
									children: SOCIAL_LINKS.map((s) => {
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: s.url,
											target: "_blank",
											rel: "noopener noreferrer me",
											"aria-label": `${s.label} (nouvel onglet)`,
											className: "inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-primary hover:bg-primary/5 hover:underline",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SocialIcon, {
												name: s.name,
												className: "h-5 w-5"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.name })]
										}) }, s.name);
									})
								})
							]
						}),
						sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card rounded-xl p-8 text-center space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-12 w-12 text-primary mx-auto" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-xl font-semibold text-foreground",
									children: t("contact.sent_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("contact.sent_body") }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => {
										setSent(false);
										setForm({
											name: "",
											email: "",
											subject: "",
											message: ""
										});
									},
									children: t("contact.send_another")
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "bg-card rounded-xl p-6 space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-heading text-lg font-semibold text-foreground",
									children: t("contact.form_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid sm:grid-cols-2 gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "name",
												children: t("contact.name")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "name",
												placeholder: t("contact.name_placeholder"),
												value: form.name,
												onChange: (e) => handleChange("name", e.target.value)
											}),
											errors.name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-destructive",
												children: errors.name
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "email",
												children: t("contact.email_label")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "email",
												type: "email",
												placeholder: t("contact.email_placeholder"),
												value: form.email,
												onChange: (e) => handleChange("email", e.target.value)
											}),
											errors.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-destructive",
												children: errors.email
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "subject",
											children: t("contact.subject")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "subject",
											placeholder: t("contact.subject_placeholder"),
											value: form.subject,
											onChange: (e) => handleChange("subject", e.target.value)
										}),
										errors.subject && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-destructive",
											children: errors.subject
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "message",
											children: t("contact.message")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "message",
											placeholder: t("contact.message_placeholder"),
											rows: 5,
											value: form.message,
											onChange: (e) => handleChange("message", e.target.value)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: `text-xs text-right ${messageLength > MESSAGE_MAX ? "text-destructive" : "text-muted-foreground"}`,
											"aria-live": "polite",
											children: [
												messageLength.toLocaleString("fr-FR"),
												" / ",
												MESSAGE_MAX.toLocaleString("fr-FR"),
												" caractères"
											]
										}),
										errors.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-destructive",
											children: errors.message
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									disabled: sending,
									className: "gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), sending ? t("contact.sending") : t("contact.send")]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-card rounded-xl p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-heading font-semibold text-foreground mb-2",
								children: t("contact.socials")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Instagram : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "@guardiens.fr"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["LinkedIn : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-primary",
									children: "Guardiens"
								})] })]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
		]
	});
};
//#endregion
export { Contact as default };
