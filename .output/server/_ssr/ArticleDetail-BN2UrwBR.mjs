import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { a as logSeoSnapshot, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowRight } from "../_libs/lucide-react6.mjs";
import { t as Building2 } from "../_libs/lucide-react20.mjs";
import { t as Calendar } from "../_libs/lucide-react25.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Compass } from "../_libs/lucide-react49.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as Facebook } from "../_libs/lucide-react64.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as getOptimizedImageUrl } from "./imageOptim-C27gM3Ui.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { a as walksPending, i as useCityWalks, n as NearbyWalksBlock } from "./GuideWalksBlock-D2OW2kKm.mjs";
import { n as breedFicheHref, r as fichesForArticle } from "./breedLinks-CIqQX_UG.mjs";
import { $ as WEEKEND_OWNER_ARTICLE_SLUG, A as LYON_CAT_OWNER_ARTICLE_SLUG, B as PRESQUILE_CAT_OWNER_ARTICLE_SLUG, C as GRENOBLE_STAY_OWNER_ARTICLE_SLUG, D as HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG, E as HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG, F as MALINOIS_OWNER_ARTICLE_SLUG, G as SECURITY_OWNER_ARTICLE_SLUG, H as RECIPROCAL_OWNER_ARTICLE_SLUG, I as OWNER_GUIDE_ARTICLE_SLUGS, J as TRUST_OWNER_ARTICLE_SLUG, K as SIAMOIS_OWNER_ARTICLE_SLUG, L as PERSAN_OWNER_ARTICLE_SLUG, M as LYON_HUB_OWNER_ARTICLE_SLUG, N as LYON_WALKS_OWNER_ARTICLE_SLUG, O as LABRADOR_OWNER_ARTICLE_SLUG, P as MAINE_COON_OWNER_ARTICLE_SLUG, Q as VILLEURBANNE_OWNER_ARTICLE_SLUG, R as PLANTS_OWNER_ARTICLE_SLUG, S as GOLDEN_OWNER_ARTICLE_SLUG, T as GUIDE_ARTICLE_SLUGS, U as SAINT_ETIENNE_OWNER_ARTICLE_SLUG, V as REACTIVE_DOG_OWNER_ARTICLE_SLUG, W as SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG, X as VENISSIEUX_OWNER_ARTICLE_SLUG, Y as VALENCE_OWNER_ARTICLE_SLUG, Z as VILLES_CHIEN_OWNER_ARTICLE_SLUG, _ as DEPARTURE_OWNER_ARTICLE_SLUG, a as AT_HOME_OWNER_ARTICLE_SLUG, b as FARM_HOME_OWNER_ARTICLE_SLUG, c as BERGER_ALLEMAND_OWNER_ARTICLE_SLUG, d as BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG, et as WELCOME_OWNER_ARTICLE_SLUG, f as CAVALIER_OWNER_ARTICLE_SLUG, g as CROIX_ROUSSE_OWNER_ARTICLE_SLUG, h as CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG, i as ANNECY_WALKS_OWNER_ARTICLE_SLUG, it as resolveImagePath, j as LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG, k as LEGAL_HOME_OWNER_ARTICLE_SLUG, l as BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG, m as CHRISTMAS_OWNER_ARTICLE_SLUG, n as AGREEMENT_OWNER_ARTICLE_SLUG, nt as WEST_LYON_OWNER_ARTICLE_SLUG, o as ArticleRenderer, p as CHOOSING_OWNER_ARTICLE_SLUG, q as SUMMER_OWNER_ARTICLE_SLUG, r as AIX_HOME_OWNER_ARTICLE_SLUG, rt as WINTER_OWNER_ARTICLE_SLUG, s as BENGAL_OWNER_ARTICLE_SLUG, t as ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG, tt as WELFARE_OWNER_ARTICLE_SLUG, u as BORDER_COLLIE_OWNER_ARTICLE_SLUG, v as DOG_OWNER_ARTICLE_SLUG, w as GRENOBLE_WALKS_OWNER_ARTICLE_SLUG, x as FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG, y as ENTRUST_HOME_OWNER_ARTICLE_SLUG, z as PREPARATION_ONLY_OWNER_ARTICLE_SLUGS } from "./ArticleRenderer-YlwGpx8z.mjs";
import { t as LegacyProjetRedirect } from "./LegacyProjetRedirect-C9dC0kyx.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { r as resolveAuthors } from "./authors-C_zCPu3w.mjs";
import { n as parseFaqFromMarkdown, t as buildFaqSchema } from "./parseFaq-DoOQM_n8.mjs";
import { t as ArticleCoverFallback } from "./ArticleCoverFallback-Cnk79HqC.mjs";
import { t as useContentStats } from "./useContentStats-B4jCHT2o.mjs";
import { n as withOrganizationGraph } from "./organizationNode-CY1ndrBI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArticleDetail-BN2UrwBR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot RACE6 : sous un article du journal qui parle de races, les fiches de
* race correspondantes (liens écrits dans le code, servis aux robots dans
* la copie Prerender, aucune lecture en base).
*/
var label = (breed) => breed.charAt(0).toUpperCase() + breed.slice(1);
var ArticleBreedFiches = ({ slug }) => {
	const fiches = fichesForArticle(slug);
	if (fiches.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "article-breed-fiches",
		className: "mt-8 p-5 rounded-xl bg-muted/50 border border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-heading text-lg font-semibold text-foreground mb-3",
			children: fiches.length === 1 ? "La fiche de race" : "Les fiches de race"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [fiches.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: breedFicheHref(f),
				className: "inline-flex items-center gap-1.5 min-h-[44px] rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:border-primary/60 hover:text-primary transition-colors",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, {
						className: "h-3.5 w-3.5 text-primary",
						"aria-hidden": "true"
					}),
					label(f.breed),
					" : guide de garde"
				]
			}, `${f.species}-${f.breed}`)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/races",
				className: "inline-flex items-center min-h-[44px] px-2 text-sm text-primary hover:underline",
				children: "Toutes les fiches de race"
			})]
		})]
	});
};
var SHARE_URL = "https://guardiens.fr/?utm_source=partage-membre&utm_medium=social&utm_campaign=lettre-fondateurs";
var SHARE_MESSAGE = "Je vous fais découvrir Guardiens, un site gratuit pour se rendre service entre gens du coin : faire garder sa maison ou ses animaux, donner ou trouver un coup de main près de chez soi. Plus nous sommes nombreux autour de chez nous, plus chacun trouve vite quelqu'un le jour où il en a besoin. C'est par ici : https://guardiens.fr";
var FEEDBACK_SUBJECT = "Mon avis (lettre des fondateurs)";
var MAX_LENGTH = 1e3;
function facebookShareUrl(url = SHARE_URL) {
	return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}
function FoundersLetterActions() {
	const { user } = useAuth();
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
	const copyMessage = async () => {
		try {
			await navigator.clipboard.writeText(SHARE_MESSAGE);
			setCopied(true);
			toast.success("Message copié : collez-le dans votre publication.", { duration: 3e3 });
			window.setTimeout(() => setCopied(false), 3e3);
		} catch {
			toast.error("Sélectionnez le texte à la main pour le copier.");
		}
	};
	const shareOnFacebook = () => {
		navigator.clipboard?.writeText(SHARE_MESSAGE).catch(() => void 0);
		window.open(facebookShareUrl(), "_blank", "noopener,noreferrer,width=640,height=560");
	};
	const shareNative = async () => {
		try {
			await navigator.share({
				title: "Guardiens",
				text: SHARE_MESSAGE,
				url: SHARE_URL
			});
		} catch {}
	};
	const senderEmail = (user?.email || email).trim();
	const canSend = message.trim().length > 0 && /@/.test(senderEmail) && !sending;
	const sendFeedback = async (e) => {
		e.preventDefault();
		if (!canSend) return;
		setSending(true);
		const { error } = await supabase.from("contact_messages").insert({
			email: senderEmail,
			name: user?.firstName || "Membre",
			subject: FEEDBACK_SUBJECT,
			message: message.trim().slice(0, MAX_LENGTH),
			source: "lettre-fondateurs"
		});
		setSending(false);
		if (error) {
			toast.error("Une erreur est survenue, veuillez réessayer.", { duration: 5e3 });
			return;
		}
		setSent(true);
		setMessage("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10 space-y-6",
		"data-founders-letter-actions": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl bg-card border border-border p-6",
			"aria-labelledby": "faire-connaitre",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "faire-connaitre",
					className: "font-heading text-xl font-semibold text-foreground mb-2",
					children: "Faites connaître Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground mb-4",
					children: "Guardiens est gratuit, et chaque inscription près de chez vous vous sert aussi : plus de gardiens et de voisins prêts à aider autour de vous. Partagez-le sur votre mur."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
					className: "rounded-lg bg-muted/60 p-4 text-sm text-foreground mb-4 whitespace-pre-line",
					children: SHARE_MESSAGE
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: shareOnFacebook,
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Facebook, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Publier sur Facebook"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: copyMessage,
							className: "gap-2",
							children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), copied ? "Message copié" : "Copier le message"]
						}),
						canNativeShare && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: shareNative,
							className: "gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Partager ailleurs"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground mt-3",
					children: "Le message est copié en même temps : collez-le dans la fenêtre Facebook qui s'ouvre."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl bg-card border border-border p-6",
			"aria-labelledby": "votre-avis",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "votre-avis",
				className: "font-heading text-xl font-semibold text-foreground mb-2",
				children: "Votre avis, en quelques mots"
			}), sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-foreground",
				role: "status",
				children: "Merci, votre message nous est bien arrivé. Nous le lisons nous-mêmes."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: sendFeedback,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Ce qui vous plaît, ce qui vous paraît flou, ce qui vous serait utile : écrivez-nous ici, le message arrive directement à Jérémie et Elisa."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: message,
							onChange: (e) => setMessage(e.target.value.slice(0, MAX_LENGTH)),
							placeholder: "Votre message",
							rows: 4,
							maxLength: MAX_LENGTH,
							className: "resize-none",
							"aria-label": "Votre avis"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute bottom-2 right-3 text-xs text-muted-foreground",
							children: [
								message.length,
								"/",
								MAX_LENGTH
							]
						})]
					}),
					!user?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "Votre email, pour vous répondre",
						"aria-label": "Votre email",
						autoComplete: "email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						disabled: !canSend,
						className: "gap-2",
						children: [sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 animate-spin",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), "Envoyer mon avis"]
					})
				]
			})]
		})]
	});
}
/**
* Ligne de gratuité sous le bouton « Publier mon annonce de garde » des guides
* propriétaires (lot SEO1, 19/10/2026).
*
* Doctrine X3c et Y3 : « Guardiens est gratuit », dit simplement, sans durée.
* Exception décidée par Jérémie le 17/10/2026 : les quatre refontes expatriés,
* La Réunion, Tahiti et Nouvelle-Calédonie gardent leur engagement de gratuité
* actuelle (participation possible au plus tôt au second semestre 2027, avec
* 30 jours de préavis, écrit dans leur texte en base).
*/
/**
* Slugs dont l'engagement tarifaire daté reste tel quel (décision du
* 17/10/2026). Mêmes valeurs que EXPAT_, REUNION_, TAHITI_ et
* CALEDONIE_OWNER_ARTICLE_SLUG de ArticleRenderer.tsx (parité verrouillée par
* src/__tests__/seo1/), écrites ici pour ne pas charger le rendu d'article.
*/
var DATED_PRICING_COMMITMENT_SLUGS = /* @__PURE__ */ new Set([
	"expat-proprietaire-faire-garder-maison-etranger",
	"garde-kaz-house-sitting-la-reunion",
	"garde-maison-animaux-tahiti",
	"garde-maison-animaux-nouvelle-caledonie"
]);
var FREE_LINE = "Guardiens est gratuit.";
var DATED_FREE_LINE = "Guardiens est gratuit.";
function ownerGuideFreeLine(slug) {
	return DATED_PRICING_COMMITMENT_SLUGS.has(slug) ? DATED_FREE_LINE : FREE_LINE;
}
var QUESTIONS = [
	{
		key: "presence",
		label: "Votre animal ou votre logement a-t-il besoin d'une présence presque continue ?"
	},
	{
		key: "soins",
		label: "Votre animal a-t-il des soins particuliers ou un comportement délicat ?"
	},
	{
		key: "relais",
		label: "Avez-vous une personne relais ou une autre solution en cas d'imprévu ?"
	}
];
function adviceFor(answers) {
	const out = [];
	if (answers.presence === "oui") out.push("Indiquez dans l'annonce une durée maximale d'absence et vérifiez-la avec chaque gardien. Une présence 24 h sur 24 n'est jamais garantie : si elle est indispensable, une solution encadrée par des professionnels peut mieux convenir.");
	else if (answers.presence === "non") out.push("Un gardien qui vit sa journée normalement, avec des absences, peut convenir. Précisez tout de même vos attentes.");
	if (answers.soins === "oui") out.push("Décrivez les soins ou le comportement précisément et demandez au gardien s'il a déjà géré une situation semblable. Laissez les consignes du vétérinaire par écrit.");
	else if (answers.soins === "non") out.push("Un guide de la maison avec les routines de repas et de sortie suffit en général.");
	if (answers.relais === "non") out.push("Identifiez une solution de repli (proche, pension, pet-sitter) avant le départ : aucun gardien ni remplaçant n'est garanti.");
	else if (answers.relais === "oui") out.push("Notez les coordonnées de votre personne relais ou de votre solution de repli dans l'accord écrit.");
	return out;
}
function HouseSittingDiagnostic() {
	const baseId = (0, import_react.useId)();
	const [answers, setAnswers] = (0, import_react.useState)({
		presence: null,
		soins: null,
		relais: null
	});
	const advice = adviceFor(answers);
	const answeredAll = Object.values(answers).every((a) => a !== null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": `${baseId}-title`,
		className: "mt-10 rounded-xl border border-border bg-muted/40 p-5 sm:p-6",
		"data-testid": "house-sitting-diagnostic",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: `${baseId}-title`,
				className: "font-heading text-xl font-semibold text-foreground",
				children: "Mini diagnostic : le house-sitting vous convient-il ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Trois questions pour préparer votre annonce. Rien n'est enregistré, ce n'est ni un avis vétérinaire ni une garantie."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 space-y-4",
				children: QUESTIONS.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-medium text-foreground",
					children: q.label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex gap-2",
					children: ["oui", "non"].map((v) => {
						const id = `${baseId}-${q.key}-${v}`;
						const checked = answers[q.key] === v;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: id,
							className: `cursor-pointer rounded-lg border px-4 py-1.5 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-primary/40"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id,
								type: "radio",
								name: `${baseId}-${q.key}`,
								value: v,
								checked,
								onChange: () => setAnswers((a) => ({
									...a,
									[q.key]: v
								})),
								className: "sr-only"
							}), v === "oui" ? "Oui" : "Non"]
						}, v);
					})
				})] }, q.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				className: "mt-5",
				children: advice.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-background p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-foreground",
						children: answeredAll ? "Nos conseils pour votre situation" : "Premiers conseils"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 list-disc space-y-1.5 pl-5 text-sm text-foreground/85",
						children: advice.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: a }, a))
					})]
				})
			})
		]
	});
}
/**
* Bloc « À propos de l'auteur » affiché en pied d'article.
* - 1 auteur identifié → photo + prénom + bio courte + lien
* - Cosigné Jérémie + Elisa → 2 photos côte à côte + 2 liens
* - Auteur générique (Guardiens, L'équipe Guardiens, etc.) → rien
*/
function ArticleAuthorBio({ authorName }) {
	const authors = resolveAuthors(authorName);
	if (authors.length === 0) return null;
	const isCosigned = authors.length > 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "mt-10 pt-8 border-t border-border",
		"aria-labelledby": "article-author-bio-heading",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "article-author-bio-heading",
			className: "font-heading text-lg font-semibold text-foreground mb-4",
			children: isCosigned ? "À propos des auteurs" : "À propos de l'auteur"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl bg-muted/40 border border-border p-5 space-y-5",
			children: isCosigned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex -space-x-3 shrink-0",
					children: authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: a.photo,
						alt: `Portrait de ${a.firstName}`,
						width: 64,
						height: 64,
						loading: "lazy",
						decoding: "async",
						className: "w-16 h-16 rounded-full object-cover border-2 border-background"
					}, a.slug))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-foreground",
							children: authors.map((a) => a.firstName).join(" & ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "Co-fondateurs de Guardiens. 5 ans de house-sitting à deux. Articles écrits depuis le terrain."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm",
							children: authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/auteurs/${a.slug}`,
								className: "text-primary hover:underline font-medium",
								children: [
									"En savoir plus sur ",
									a.firstName,
									" →"
								]
							}, a.slug))
						})
					]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleAuthor, { author: authors[0] })
		})]
	});
}
function SingleAuthor({ author }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: author.photo,
			alt: `Portrait de ${author.firstName}`,
			width: 72,
			height: 72,
			loading: "lazy",
			decoding: "async",
			className: "w-18 h-18 rounded-full object-cover shrink-0",
			style: {
				width: 72,
				height: 72
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex-1 min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium text-foreground",
					children: author.firstName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: author.shortBio
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/auteurs/${author.slug}`,
					className: "inline-block mt-2 text-sm text-primary hover:underline font-medium",
					children: [
						"Tous les articles de ",
						author.firstName,
						" →"
					]
				})
			]
		})]
	});
}
var STRIP_LEADING_NUM = /^\s*\d+[\.\)]\s*/;
/** Strip markdown emphasis/links and HTML for clean Schema.org text. */
function stripMarkdown(s) {
	return s.replace(/<!--[\s\S]*?-->/g, "").replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\s+/g, " ").trim();
}
function parseHowToFromMarkdown(markdown) {
	const lines = markdown.split("\n");
	let startIdx = -1;
	for (let i = 0; i < lines.length; i++) {
		const m = lines[i].match(/^##\s+(.+)$/);
		if (m && /étapes?|etapes?/i.test(m[1])) {
			startIdx = i + 1;
			break;
		}
	}
	if (startIdx === -1) return [];
	const steps = [];
	let currentName = "";
	let currentBuf = [];
	const flush = () => {
		if (currentName) {
			const text = stripMarkdown(currentBuf.join(" "));
			if (text) steps.push({
				name: currentName,
				text
			});
		}
		currentName = "";
		currentBuf = [];
	};
	for (let i = startIdx; i < lines.length; i++) {
		const line = lines[i];
		if (/^##\s+/.test(line)) {
			flush();
			break;
		}
		const h3 = line.match(/^###\s+(.+)$/);
		if (h3) {
			flush();
			currentName = stripMarkdown(h3[1].replace(STRIP_LEADING_NUM, ""));
			continue;
		}
		if (currentName && line.trim()) {
			if (/^[>`|]/.test(line.trim())) continue;
			if (/^<!--/.test(line.trim())) continue;
			currentBuf.push(line);
		}
	}
	flush();
	return steps;
}
function buildHowToSchema(steps, opts) {
	if (steps.length < 2) return null;
	return {
		"@context": "https://schema.org",
		"@type": "HowTo",
		name: opts.name,
		...opts.description ? { description: opts.description } : {},
		step: steps.map((s, i) => ({
			"@type": "HowToStep",
			position: i + 1,
			name: s.name,
			text: s.text
		}))
	};
}
/** Échappe les jokers de LIKE pour une égalité stricte (casse ignorée). */
var escapeLike = (value) => value.replace(/[\\%_]/g, (c) => `\\${c}`);
/** Parmi des lignes candidates, la ville au nom le plus court, puis l'ordre alphabétique. */
var pickClosestCity = (rows) => {
	const usable = rows.filter((r) => r && typeof r.slug === "string" && r.slug);
	if (usable.length === 0) return null;
	return [...usable].sort((a, b) => {
		const la = (a.city ?? "").length;
		const lb = (b.city ?? "").length;
		if (la !== lb) return la - lb;
		return (a.city ?? "").localeCompare(b.city ?? "", "fr");
	})[0];
};
var readRows = (res) => !res || res.error || !Array.isArray(res.data) ? [] : res.data;
/**
* Rend le slug de la ligne publiée qui correspond à la ville de l'article, ou
* null. Une lecture en erreur compte comme « rien trouvé » ; une exception
* réseau remonte à l'appelant (qui clôt alors la recherche).
*/
var findCitySlug = async (client, table, city) => {
	const wanted = city.trim();
	if (!wanted) return null;
	const base = () => {
		let q = client.from(table).select("slug, city").eq("published", true);
		if (table === "seo_city_pages") q = q.not("slug", "like", "test-%");
		return q;
	};
	const exact = readRows(await base().ilike("city", escapeLike(wanted)).order("slug").limit(1));
	if (exact.length > 0) return exact[0].slug;
	return pickClosestCity(readRows(await base().ilike("city", `%${escapeLike(wanted)}%`).order("city").limit(20)))?.slug ?? null;
};
var CONTACT_FIRST_ARTICLE_SLUGS = /* @__PURE__ */ new Set([
	"veterinaire-urgence-lyon-guide",
	"veterinaire-urgence-annecy-haute-savoie",
	"veterinaire-urgence-grenoble-isere"
]);
var GUIDE_COVER_CLASSES = {
	"c-est-quoi-le-house-sitting": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[CLERMONT_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[REACTIVE_DOG_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[HAUTE_SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[LEGAL_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[LYON_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"preparer-maison-avant-vacances": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"proprietaire-preparer-garde-maison": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"pet-sitting-grenoble-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"petites-missions-entraide-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"pet-sitting-chambery-savoie": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"pet-sitting-clermont-ferrand-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"malinois-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"pet-sitting-annecy-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-saint-etienne-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-vs-pension-comparatif": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-grenoble": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-caluire-et-cuire": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-chambery": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-annecy": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"house-sitting-aura-guide-complet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"guide-house-sitting-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"guide-lieu-meilleurs-parcs-chiens-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"gardiennage-maison-vacances-aura": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"golden-retriever-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"garde-a-domicile-vs-pension": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"garde-chien-lyon-solutions": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"devenir-pet-sitter-guide-debutant": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"erreurs-premiere-garde": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"conseils-garder-chien": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"devenir-gardien-guide-complet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"bouledogue-francais-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"conseil-gardien-creer-profil-attractif-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"berger-australien-guide": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"border-collie-lyon-guide-race": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"technologie-recreer-lien-pres-de-chez-soi": "w-full h-auto max-h-[520px] object-contain bg-muted/30",
	"se-sentir-utile-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[SIAMOIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"petites-missions-entraide-guardiens": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"reseau-entraide-quartier-lyon-aura": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"oser-demander-coup-de-main-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[PERSAN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[MAINE_COON_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[MALINOIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"jardinage-entraide-quartier-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[LABRADOR_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"jardinage-entraide-locale-grenoble": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"jardinage-entraide-quartier-annecy": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"idees-coups-de-main-entraide-pres-de-chez-soi": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[GOLDEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"courses-aide-domicile-entraide-senior-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"demenagement-entraide-locale-france": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"chantier-participatif-low-tech-participer-lancer-projet": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"chantier-participatif-projet-collectif-cadre-legal": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"bricolage-montage-meubles-entraide-grenoble-lyon": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[CAVALIER_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[BORDER_COLLIE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[BOULEDOGUE_FRANCAIS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[BERGER_ALLEMAND_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[BERGER_AUSTRALIEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	"apprendre-menuiserie-permaculture-ecoconstruction-gratuitement": "w-full h-[300px] sm:h-[420px] object-cover object-center",
	[BENGAL_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-bottom",
	"abandon-animaux-france-chiffres-causes": "w-full h-[360px] sm:h-[480px] object-cover object-center",
	"temoignage-premiere-garde-auvergne": "w-full h-[360px] sm:h-[560px] object-cover object-[center_60%]",
	"voyager-gratuitement-france-house-sitting": "w-full h-[300px] sm:h-[420px] object-cover object-center",
	"notre-histoire-pet-sitting-argentine-lyon": "w-full h-[360px] sm:h-[560px] object-contain bg-muted/30",
	"premiers-pas-sur-guardiens": "w-full h-[360px] sm:h-[560px] object-cover object-[center_45%]",
	"comment-fonctionne-guardiens-et-le-house-sitting-entre-particuliers": "w-full h-[360px] sm:h-[520px] object-cover object-bottom",
	"devenir-gardien-pro-animalier": "w-full h-[360px] sm:h-[520px] object-cover object-[center_55%]",
	"devenir-gardien-urgence-guardiens": "w-full h-[360px] sm:h-[560px] object-contain bg-muted/30",
	"comment-devenir-home-sitter-france-guide-debutant": "w-full h-[360px] sm:h-[560px] object-cover object-[center_65%]",
	"devenir-gardien-maison-etranger": "w-full h-[320px] sm:h-[480px] object-cover object-[center_65%]",
	"creer-profil-gardien-attractif": "w-full h-[360px] sm:h-[520px] object-cover object-[center_20%]",
	"reussir-premiere-garde-house-sitting": "w-full h-[360px] sm:h-[520px] object-contain bg-muted/30",
	[ANNECY_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_70%]",
	[GRENOBLE_WALKS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-bottom",
	[VILLES_CHIEN_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-bottom",
	"arroser-plantes-vacances-lyon": "w-full h-[300px] sm:h-[420px] object-cover object-[center_35%]",
	"arroser-plantes-vacances-annecy": "w-full h-[360px] sm:h-[520px] object-cover object-[center_15%]",
	"arroser-plantes-vacances-grenoble": "w-full h-[360px] sm:h-[520px] object-cover object-[center_25%]",
	["boom-pet-sitting-lyon-2026"]: "w-full h-[300px] sm:h-[360px] object-cover object-bottom",
	[VILLEURBANNE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_60%]",
	[VALENCE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_75%]",
	[VENISSIEUX_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_65%]",
	[GRENOBLE_STAY_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-[center_80%]",
	[SAINT_ETIENNE_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[560px] object-cover object-[center_75%]",
	[AIX_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",
	[FARM_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	["gerer-animaux-difficiles-garde"]: "w-full h-[300px] sm:h-[360px] object-contain bg-muted/30",
	[SAVOIE_ANIMALS_OWNER_ARTICLE_SLUG]: "w-full h-[360px] sm:h-[520px] object-cover object-[center_55%]",
	[HAUTE_SAVOIE_STAY_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
	[FRANCE_PRACTICAL_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",
	[SUMMER_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[LYON_HUB_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[WEST_LYON_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover",
	[CROIX_ROUSSE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[PRESQUILE_CAT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[LYON_HOLIDAY_DOG_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[LYON_CAT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[ENTRUST_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[ABSENCE_SITUATIONS_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[420px] object-cover object-[center_45%]",
	[AT_HOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[WELFARE_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[WELCOME_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[DEPARTURE_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_65%]",
	[TRUST_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
	[AGREEMENT_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
	[DOG_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-contain bg-muted/30",
	[RECIPROCAL_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_30%]",
	[PLANTS_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_30%]",
	[SECURITY_OWNER_ARTICLE_SLUG]: "w-full h-[200px] sm:h-[260px] object-cover object-[center_65%]",
	[WINTER_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_65%]",
	[CHOOSING_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover",
	[CHRISTMAS_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_45%]",
	[WEEKEND_OWNER_ARTICLE_SLUG]: "w-full h-[300px] sm:h-[360px] object-cover object-[center_70%]"
};
var CATEGORY_LABELS = {
	conseil: "Conseil",
	guide_ville: "Guide ville",
	race: "Races & espèces",
	temoignage: "Témoignage",
	astuce: "Astuce",
	conseil_gardien: "Conseil gardien",
	conseil_proprio: "Conseil proprio",
	guide_race: "Guide race",
	guide_lieu: "Guide lieu",
	actualite: "Actualité",
	ville: "Ville",
	vie_locale: "Vie locale",
	guide_local: "Guide local",
	guide_pratique: "Guide pratique",
	saisonnier: "Saisonnier",
	guide_central: "Guide central",
	thematique: "Thématique"
};
/** Generate alt text from article data when hero_image_alt is empty */
function generateAltText(article) {
	const cat = article.category;
	const city = article.city || "";
	const title = article.title;
	if (cat === "guide_race" || cat === "race") return `${title}, guide garde d'animaux Guardiens`;
	if (cat === "ville" || cat === "guide_ville") return `House-sitting à ${city || title}, gardiens de confiance`;
	if (cat === "vie_locale") return `${title}, entraide Guardiens`;
	if (cat === "guide_lieu" || cat === "guide_local") return city ? `${title} à ${city}, guide Guardiens` : `${title}, guide Guardiens`;
	return `${title}, Guardiens`;
}
/**
* Tiny child component: re-runs after PageMeta has written the head so we can
* record both the DB-level article context and the resulting <head>.
*/
function ArticleSeoLogger({ article }) {
	(0, import_react.useEffect)(() => {
		logSeoSnapshot({
			path: `/actualites/${article.slug}`,
			source: "ArticleDetail",
			input: {
				title: article.meta_title || article.title,
				description: article.meta_description || article.excerpt,
				canonical: article.canonical_url ?? null,
				noindex: article.noindex === true,
				type: "article"
			},
			article: {
				id: article.id,
				slug: article.slug,
				canonical_url: article.canonical_url,
				noindex: article.noindex,
				meta_title: article.meta_title,
				meta_description: article.meta_description
			}
		});
	}, [article]);
	return null;
}
var EMPTY_RELATED = [];
/** Redirection eventuelle (table redirects, source de verite unique), puis l'article publie. */
async function loadArticleMain(slug) {
	let current = slug;
	const visited = /* @__PURE__ */ new Set([current]);
	for (let i = 0; i < 5; i++) {
		const { data: red, error: redirectError } = await supabase.from("redirects").select("slug_to").eq("scope", "article").eq("slug_from", current).maybeSingle();
		if (redirectError) throw redirectError;
		if (!red?.slug_to || visited.has(red.slug_to)) break;
		if (red.slug_to.startsWith("/")) return {
			article: null,
			canonicalRedirect: red.slug_to
		};
		current = red.slug_to;
		visited.add(current);
	}
	if (current !== slug) return {
		article: null,
		canonicalRedirect: `/actualites/${current}`
	};
	const { data, error } = await supabase.from("articles").select("*").eq("slug", slug).eq("published", true).maybeSingle();
	if (error) throw error;
	return {
		article: data ?? null,
		canonicalRedirect: null
	};
}
/** Maillage interne (hub & spoke) et rattachement a la ville de l'article. */
async function loadArticleExtras(art) {
	const slug = art.slug;
	const outgoingSlugs = Array.isArray(art.internal_links) ? art.internal_links.map((l) => {
		const m = String(l?.url ?? "").match(/^\/actualites\/([^/?#]+)/);
		return m ? m[1] : null;
	}).filter((x) => !!x && x !== slug) : [];
	const [outgoingRes, incomingRes, sameCatRes] = await Promise.all([
		outgoingSlugs.length > 0 ? supabase.from("articles").select("slug, title, excerpt, category").eq("published", true).in("slug", outgoingSlugs) : Promise.resolve({ data: [] }),
		supabase.from("articles").select("slug, title, excerpt, category").eq("published", true).neq("slug", slug).contains("internal_links", JSON.stringify([{ url: `/actualites/${slug}` }])).limit(6),
		supabase.from("articles").select("slug, title, excerpt, category").eq("published", true).eq("category", art.category).neq("slug", slug).limit(6)
	]);
	const seen = /* @__PURE__ */ new Set();
	const merged = [];
	for (const list of [
		outgoingRes.data,
		incomingRes.data,
		sameCatRes.data
	]) for (const a of list ?? []) if (!seen.has(a.slug)) {
		seen.add(a.slug);
		merged.push(a);
	}
	const relatedArticles = merged.slice(0, 4);
	let cityGuideSlug = null;
	let cityPageSlug = null;
	if (art.city) try {
		cityGuideSlug = await findCitySlug(supabase, "city_guides", art.city) ?? null;
		cityPageSlug = await findCitySlug(supabase, "seo_city_pages", art.city) ?? null;
	} catch {}
	return {
		relatedArticles,
		cityGuideSlug,
		cityPageSlug
	};
}
function ArticleDetail() {
	const { slug } = useParams$1();
	const { t } = useTranslation();
	const { user, isAuthenticated } = useAuth();
	const { data: main, isPending: mainPending, isError: loadFailed } = useQuery({
		queryKey: ["article-detail", slug],
		enabled: !!slug,
		queryFn: () => loadArticleMain(slug)
	});
	const article = main?.article ?? null;
	const canonicalRedirect = main?.canonicalRedirect ?? null;
	const loading = !!slug && mainPending;
	const { data: extras, isPending: extrasPending } = useQuery({
		queryKey: ["article-detail-extras", slug],
		enabled: !!article,
		queryFn: () => loadArticleExtras(article)
	});
	const relatedArticles = extras?.relatedArticles ?? EMPTY_RELATED;
	const cityGuideSlug = extras?.cityGuideSlug ?? null;
	const cityPageSlug = extras?.cityPageSlug ?? null;
	const cityLookupDone = !!article && (!article.city || !extrasPending);
	const articleWalks = useCityWalks(cityGuideSlug, 3);
	const { values: contentStats, isLoading: contentStatsLoading } = useContentStats({ citySlug: cityPageSlug });
	(0, import_react.useEffect)(() => {
		if (!article) return;
		const handler = (e) => {
			const download = e.target?.closest?.("a[data-download-file]");
			if (download) {
				trackEvent("download_clicked", {
					source: `article:${article.slug}`,
					metadata: {
						article_slug: article.slug,
						file: download.getAttribute("data-download-file")
					}
				});
				return;
			}
			const target = e.target?.closest?.("a[data-article-cta='true']");
			if (!target) return;
			const ctaPosition = target.getAttribute("data-cta-position") || void 0;
			const ctaRole = target.getAttribute("data-cta-role") || void 0;
			const articleSlug = target.getAttribute("data-article-slug") || article.slug;
			trackEvent("cta_click", {
				source: `article:${articleSlug}`,
				metadata: {
					article_slug: articleSlug,
					cta_position: ctaPosition,
					cta_role: ctaRole,
					href: target.getAttribute("href")
				}
			});
		};
		document.addEventListener("click", handler, { capture: true });
		return () => document.removeEventListener("click", handler, { capture: true });
	}, [article]);
	if (loadFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (canonicalRedirect) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: canonicalRedirect,
		title: "Article déplacé",
		description: "Cet article est disponible à son adresse actuelle."
	});
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl mx-auto px-4 py-8 space-y-6 min-h-[100svh]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Chargement de l’article",
				description: "Chargement de l’article Guardiens.",
				noindex: true,
				noCanonical: true,
				ready: false
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-8 w-48" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64 w-full rounded-lg" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-6 w-3/4" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-full" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-full" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-4 w-2/3" })
		]
	});
	if (!article) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const altText = article.hero_image_alt || generateAltText(article);
	const isGuide = GUIDE_ARTICLE_SLUGS.has(article.slug);
	const internalLinks = (article.internal_links || []).map((link) => ({
		text: link.text || link.anchor || "",
		url: link.url || (link.slug ? `/actualites/${link.slug}` : "#")
	})).filter((l) => l.text);
	const articleSchema = {
		"@context": "https://schema.org",
		"@type": "Article",
		"headline": article.meta_title || article.title,
		"description": article.meta_description || article.excerpt,
		"url": `https://guardiens.fr/actualites/${article.slug}`,
		"datePublished": isGuide ? article.published_at || article.created_at : article.created_at,
		"dateModified": article.updated_at,
		...article.cover_image_url && { "image": article.cover_image_url },
		"author": (() => {
			const matched = resolveAuthors(article.author_name);
			if (matched.length === 0) return {
				"@type": "Organization",
				"name": "Guardiens",
				"url": "https://guardiens.fr"
			};
			const persons = matched.map((a) => ({
				"@type": "Person",
				"name": a.firstName,
				"url": `https://guardiens.fr/auteurs/${a.slug}`
			}));
			return persons.length === 1 ? persons[0] : persons;
		})(),
		"publisher": { "@id": "https://guardiens.fr/#organization" },
		"mainEntityOfPage": {
			"@type": "WebPage",
			"@id": `https://guardiens.fr/actualites/${article.slug}`
		}
	};
	const faqItems = parseFaqFromMarkdown(article.content);
	const faqSchema = buildFaqSchema(faqItems);
	const howToSchema = buildHowToSchema(parseHowToFromMarkdown(article.content), {
		name: article.meta_title || article.title,
		description: article.meta_description || article.excerpt || void 0
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: article.meta_title || article.title,
			description: article.meta_description || article.excerpt,
			path: `/actualites/${article.slug}`,
			image: article.cover_image_url || void 0,
			type: "article",
			publishedAt: article.published_at || void 0,
			author: article.author_name,
			noindex: article.noindex === true,
			canonical: article.canonical_url || void 0,
			ready: cityLookupDone && !contentStatsLoading && !walksPending(cityGuideSlug, articleWalks),
			extraMeta: isGuide && article.hero_image_alt ? [{
				attr: "property",
				key: "og:image:alt",
				content: article.hero_image_alt
			}, {
				attr: "name",
				key: "twitter:image:alt",
				content: article.hero_image_alt
			}] : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleSeoLogger, { article }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(withOrganizationGraph(articleSchema)) }
			}),
			faqSchema && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(faqSchema) }
			}),
			howToSchema && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(howToSchema) }
			})
		] }),
		article.category === "guide_lieu" && article.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "LocalBusiness",
				"name": `Guardiens, garde d'animaux et house-sitting ${article.city}`,
				"description": article.excerpt,
				"url": `https://guardiens.fr/actualites/${article.slug}`,
				"address": {
					"@type": "PostalAddress",
					"addressLocality": article.city,
					...article.region ? { "addressRegion": article.region } : {},
					"addressCountry": "FR"
				},
				"priceRange": "Guardiens est gratuit"
			}) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
			label: t("article.news", "Le journal"),
			href: "/actualites"
		}, { label: article.title }] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "max-w-3xl mx-auto px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: isGuide ? "mb-6" : "mb-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mb-3 flex-wrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: t(`article.categories.${article.category}`, CATEGORY_LABELS[article.category] || article.category)
							}), article.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
									article.city,
									article.region ? `, ${article.region}` : ""
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl md:text-4xl font-heading font-bold text-foreground mb-3 leading-tight",
							children: article.title
						}),
						isGuide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								"data-testid": "article-byline",
								children: [
									"Par ",
									article.author_name,
									", mis à jour le ",
									format(new Date(article.updated_at), "d MMMM yyyy", { locale: fr })
								]
							}),
							article.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 rounded-xl border-l-4 border-primary bg-primary/5 px-5 py-4 text-base leading-relaxed text-foreground",
								"data-testid": "article-summary",
								children: article.excerpt
							}),
							OWNER_GUIDE_ARTICLE_SLUGS.has(article.slug) && !PREPARATION_ONLY_OWNER_ARTICLE_SLUGS.has(article.slug) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-col items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: isAuthenticated ? "/sits/create" : "/inscription?role=owner&redirect=%2Fsits%2Fcreate",
									className: "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-3 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
									"data-article-cta": "true",
									"data-cta-position": "top",
									"data-cta-role": "owner",
									"data-article-slug": article.slug,
									children: "Publier mon annonce de garde"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: ownerGuideFreeLine(article.slug)
								})]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-sm text-muted-foreground mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5" }), (() => {
								const dfLocale = fr;
								const isUpdated = article.updated_at && article.created_at && new Date(article.updated_at).getTime() - new Date(article.created_at).getTime() > 864e5;
								const d = isUpdated ? article.updated_at : article.published_at || article.created_at;
								const formatted = format(new Date(d), "d MMMM yyyy", { locale: dfLocale });
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(isUpdated ? "article.updatedOn" : "article.publishedOn", {
									date: formatted,
									defaultValue: `${isUpdated ? "Mis à jour le" : "Publié le"} ${formatted}`
								}) });
							})()]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4 text-sm text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3.5 w-3.5" }), article.author_name]
							}), article.published_at && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5" }), format(new Date(article.published_at), "d MMMM yyyy", { locale: fr })]
							})]
						})] })
					]
				}),
				!CONTACT_FIRST_ARTICLE_SLUGS.has(article.slug) && (article.cover_image_url ? (() => {
					return /\.png(\?|$)/i.test(article.cover_image_url) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-8 -mx-2 sm:-mx-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: resolveImagePath(article.cover_image_url),
							alt: altText,
							className: "block w-full h-auto",
							loading: "eager",
							decoding: "async",
							width: 1600,
							height: 896
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: isGuide ? "rounded-xl overflow-hidden mb-6" : "rounded-xl overflow-hidden mb-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: getOptimizedImageUrl(resolveImagePath(article.cover_image_url), 800, 75),
							alt: altText,
							className: isGuide ? GUIDE_COVER_CLASSES[article.slug] || (OWNER_GUIDE_ARTICLE_SLUGS.has(article.slug) ? "w-full h-[200px] sm:h-[260px] object-cover" : "w-full h-[200px] sm:h-[260px] object-contain bg-muted/30") : "w-full h-auto max-h-96 object-cover",
							loading: "eager",
							decoding: "async",
							width: 800,
							height: 427
						})
					});
				})() : article.slug === "guardiens-gratuit-mot-des-fondateurs" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleCoverFallback, {
					title: article.title,
					className: "aspect-[16/9] rounded-xl mb-8"
				})),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleRenderer, {
					content: article.content,
					userRole: isAuthenticated ? user?.role : void 0,
					slug: article.slug,
					placeholderValues: contentStats
				}),
				article.slug === "guardiens-gratuit-mot-des-fondateurs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoundersLetterActions, {}),
				article.slug === "c-est-quoi-le-house-sitting" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HouseSittingDiagnostic, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleAuthorBio, { authorName: article.author_name }),
				internalLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 p-5 rounded-xl bg-muted/50 border border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-lg font-semibold text-foreground mb-3",
						children: isGuide ? "Ressources utiles" : "À lire aussi"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: internalLinks.slice(0, 4).map((link, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: link.url,
							className: "group flex items-center gap-2 p-3 rounded-lg bg-background border border-border hover:border-primary/30 hover:shadow-sm transition-all",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2",
								children: link.text
							})]
						}, i))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArticleBreedFiches, { slug: article.slug }),
				(cityGuideSlug || cityPageSlug) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 p-4 rounded-lg bg-muted/50 border border-border space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium text-foreground",
						children: [
							"En savoir plus sur ",
							article.city,
							" :"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3",
						children: [cityPageSlug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/house-sitting/${cityPageSlug}`,
							className: "inline-flex items-center gap-1.5 text-sm text-primary hover:underline",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-3.5 w-3.5" }),
								"Pet sitting à ",
								article.city
							]
						}), cityGuideSlug && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/guides/${cityGuideSlug}`,
							className: "inline-flex items-center gap-1.5 text-sm text-primary hover:underline",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "h-3.5 w-3.5" }),
								"Guide local ",
								article.city
							]
						})]
					})]
				}),
				cityGuideSlug && article.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NearbyWalksBlock, {
					guideSlug: cityGuideSlug,
					city: article.city,
					source: "article"
				}),
				!isGuide && article.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2 mt-10 pt-6 border-t border-border",
					children: article.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						className: "text-xs",
						children: ["#", tag]
					}, tag))
				}),
				!isGuide && relatedArticles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 pt-8 border-t border-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl font-semibold text-foreground mb-4",
						children: "Articles liés"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
						children: relatedArticles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/actualites/${a.slug}`,
							className: "group",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
								className: "h-full hover:shadow-md transition-shadow",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
									className: "p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											className: "mb-2 text-xs",
											children: CATEGORY_LABELS[a.category] || a.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1",
											children: a.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground line-clamp-2",
											children: a.excerpt
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary",
											children: ["Lire ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3 w-3" })]
										})
									]
								})
							})
						}, a.slug))
					})]
				})
			]
		})] })
	] });
}
//#endregion
export { ArticleDetail as default };
