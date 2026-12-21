import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowUp } from "../_libs/lucide-react8.mjs";
import { t as Car } from "../_libs/lucide-react27.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as ChevronDown } from "../_libs/lucide-react32.mjs";
import { t as ChevronLeft } from "../_libs/lucide-react33.mjs";
import { t as ChevronRight } from "../_libs/lucide-react34.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as Circle } from "../_libs/lucide-react44.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as HandHeart } from "../_libs/lucide-react77.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPinOff } from "../_libs/lucide-react105.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as RotateCcw } from "../_libs/lucide-react128.mjs";
import { t as ShieldCheck } from "../_libs/lucide-react139.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { r as getDeptCode, t as DEPT_NAMES } from "./departments-DVbRxmXx.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { a as VOLUNTEER_STRUCTURE_TYPES, i as VOLUNTEER_SKILLS, n as VOLUNTEER_CHECKBOX_LABEL, o as VOLUNTEER_WAITING_SENTENCE, r as VOLUNTEER_FREQUENCIES, t as EMPTY_VOLUNTEER_AVAILABILITY } from "./volunteerAvailability-WcA1zXO2.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { n as CollapsibleContent, r as CollapsibleTrigger, t as Collapsible } from "./collapsible-CFDy3ouQ.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { t as formatFirstName } from "./formatFirstName-BSQ3QQx9.mjs";
import { i as moderateContent } from "./moderation-9YaRgA8i.mjs";
import { t as FieldRole } from "./FieldRole-DZ12ug8H.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
import { n as detectContactDetails } from "./contact-details-BCrTC-ih.mjs";
import { t as ChipSelect } from "./ChipSelect-CxcT3Aqa.mjs";
import { r as petNamesLine } from "./lookDashboard-DwDZERc9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/OwnerProfileSummary-D1ztTJDs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
i18n.addResourceBundle("fr", "common", JSON.parse("{\"profile_page\":{\"sitter_meta_title\":\"Mon profil\",\"sitter_meta_description\":\"Modifiez votre profil gardien Guardiens.\",\"next\":\"Suivant : {{label}}\",\"saved\":\"Enregistré\",\"dirty\":\"Modifications non enregistrées\",\"save_error\":\"Enregistrement impossible, vos modifications sont conservées. Réessayez.\",\"saving\":\"Sauvegarde…\",\"save\":\"Sauvegarder\",\"tooltip_nothing\":\"Aucune modification à sauvegarder\",\"tooltip_blocked\":\"Sauvegarde impossible\",\"tooltip_motivation\":\"Motivation trop courte ({{count}}/50 caractères)\",\"mobility_toast_title\":\"Mobilité complétée\",\"mobility_toast_desc\":\"Vos préférences de mobilité sont enregistrées.\",\"owner_sections\":{\"identity\":{\"label\":\"Identité\",\"subtitle\":\"Qui vous êtes\"},\"housing\":{\"label\":\"Logement\",\"subtitle\":\"Votre maison\"},\"animals\":{\"label\":\"Animaux\",\"subtitle\":\"Vos animaux\"},\"rules\":{\"label\":\"Attentes\",\"subtitle\":\"Ce que vous cherchez\"},\"communication\":{\"label\":\"Accueil\",\"subtitle\":\"Accueil & guide\"},\"skills\":{\"label\":\"Savoir-faire\",\"subtitle\":\"Ce que vous proposez aux gens du coin\"},\"gallery\":{\"label\":\"Galerie\",\"subtitle\":\"Photos de votre maison\"}},\"sitter_sections\":{\"identity\":{\"label\":\"Identité\",\"subtitle\":\"Qui vous êtes\"},\"sitter\":{\"label\":\"Profil gardien\",\"subtitle\":\"Pendant la garde, votre rythme\"},\"experience\":{\"label\":\"Animaux\",\"subtitle\":\"Ce que vous acceptez\"},\"mobility\":{\"label\":\"Mobilité & Rayon\",\"subtitle\":\"Votre rayon\"},\"gallery\":{\"label\":\"Galerie\",\"subtitle\":\"Vos gardes en photos\"},\"experiences\":{\"label\":\"Expériences\",\"subtitle\":\"Expériences hors Guardiens\"},\"skills\":{\"label\":\"Savoir-faire\",\"subtitle\":\"Coups de main, animaux, formations\"}},\"criteria\":{\"name_postal\":\"Prénom et code postal (ou ville hors de France)\",\"avatar\":\"Photo de profil\",\"pet\":\"Au moins un animal présenté\",\"housing_desc\":\"Logement décrit (50 caractères ou plus)\",\"gallery_one\":\"Galerie : une photo de votre maison\",\"bio_50\":\"Présentation de 50 caractères ou plus\",\"owner_skill\":\"Savoir-faire à partager : au moins un\",\"identity_verified\":\"Identité vérifiée\",\"skill\":\"Savoir-faire : au moins un\",\"lifestyle\":\"Vos habitudes : au moins une case\",\"sitter_gallery_one\":\"Galerie : 3 photos (4 points dès la première)\",\"affinity\":\"Affinités : 3 sur 5 (intérêts, langues, rythme, ambiance du foyer, gardien idéal)\",\"affinity_identity\":\"Vos affinités (intérêts, langues, rythme de vie)\",\"affinity_rules\":\"Vos affinités avec les gardiens (ambiance du foyer, gardien idéal)\",\"affinity_sitter\":\"Affinités : 3 sur 4 (intérêts, langues, rythme, animaux que vous gardez)\"},\"hints\":{\"tab_identity\":\"Onglet Identité.\",\"tab_animals\":\"Onglet Animaux.\",\"tab_gallery\":\"Onglet Galerie.\",\"tab_skills\":\"Onglet Savoir-faire.\",\"tab_sitter\":\"Onglet Profil gardien.\",\"settings_verif\":\"Envoyez vos documents depuis Paramètres, rubrique Vérification.\",\"chars_50\":\"{{count}}/50 caractères.\",\"add_avatar_identity\":\"Ajoutez une photo dans Identité.\"},\"score_groups\":{\"trust\":\"Ce qui rassure sur votre fiche\",\"match\":\"Ce qui affine vos matchs\",\"help\":\"Ce qui sert l'entraide\"},\"match_signals\":{\"presence\":\"Votre présence pendant la garde\",\"trips\":\"Vos trajets sur place\",\"presence_expected\":\"La présence que vous attendez pendant la garde\",\"weighs_double\":\"Compte double dans vos affinités avec chaque annonce.\",\"weighs_double_car\":\"Compte double sur les annonces où une voiture est nécessaire.\",\"weighs_double_owner\":\"Compte double dans vos affinités avec chaque gardien.\"},\"score_footnote_sitter\":\"Hors jauge, et utilisés pour vos matchs : présence pendant la garde, trajets sur place, compétences pointues avec les animaux.\",\"score_footnote_owner\":\"Hors jauge, et repris dans vos annonces et l'accord de garde : présence attendue, règles de la maison, accueil.\"}}"), true, true);
/** Espaces regroupés, bords retirés, 30 caractères au plus. */
function cleanPassion(raw) {
	return raw.replace(/\s+/g, " ").trim().slice(0, 30);
}
/** Refus avant tout appel réseau : vide, doublon, plein, coordonnées. */
function passionRefusal(text, current) {
	if (!text) return "Écrivez quelques mots.";
	if (current.length >= 2) return "Deux passions, c'est complet.";
	if (current.some((p) => p.toLocaleLowerCase("fr") === text.toLocaleLowerCase("fr"))) return "Cette passion figure déjà sur votre profil.";
	if (detectContactDetails(text).length > 0) return "Les coordonnées passent par la messagerie, gardez ici le nom d'une passion.";
	return null;
}
/**
* « Une autre passion ? » (lot SC5, 10/11/2026) : deux passions en texte libre,
* 30 caractères chacune, relues par la modération, enregistrées aussitôt dans
* other_passions (à part du bouton Enregistrer, pour qu'une colonne absente ne
* bloque jamais le reste du profil), affichées sur la fiche, hors calcul
* d'affinité.
*/
var OtherPassionsField = ({ table, initial }) => {
	const id = (0, import_react.useId)();
	const { user } = useAuth();
	const userId = user?.id;
	const [items, setItems] = (0, import_react.useState)(initial);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setItems(initial);
	}, [initial.join("\0")]);
	const write = async (next) => {
		if (!userId) return false;
		const { data, error } = await supabase.from(table).update({ other_passions: next }).eq("user_id", userId).select("user_id");
		return !error && Array.isArray(data) && data.length > 0;
	};
	const add = async () => {
		const text = cleanPassion(draft);
		const refusal = passionRefusal(text, items);
		if (refusal) {
			setMessage(refusal);
			return;
		}
		setBusy(true);
		setMessage(null);
		if ((await moderateContent("bio", text)).status === "block") {
			setBusy(false);
			setMessage("Ce texte est retenu par une vérification automatique. Choisissez d'autres mots.");
			return;
		}
		const next = [...items, text];
		const ok = await write(next);
		setBusy(false);
		if (!ok) {
			setMessage("Enregistrement impossible pour le moment. Réessayez.");
			return;
		}
		setItems(next);
		setDraft("");
		setMessage(next.length >= 2 ? "Deux passions, c'est complet." : "C'est sur votre profil.");
	};
	const remove = async (p) => {
		const next = items.filter((x) => x !== p);
		setBusy(true);
		const ok = await write(next);
		setBusy(false);
		if (!ok) {
			setMessage("Enregistrement impossible pour le moment. Réessayez.");
			return;
		}
		setItems(next);
		setMessage(null);
	};
	const full = items.length >= 2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2.5",
		"data-field": "other_passions",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: `${id}-input`,
				className: "block text-base font-medium leading-snug",
				children: "Une autre passion ?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: `${id}-help`,
				className: "text-sm text-muted-foreground",
				children: "Deux au plus, quelques mots chacune."
			}),
			items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-2",
				"aria-label": "Vos autres passions",
				children: items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "inline-flex min-h-11 items-center gap-0.5 rounded-full bg-pastel-honey pl-3.5 pr-0 text-[15px] font-medium text-pastel-honey-ink",
					children: [p, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => remove(p),
						disabled: busy,
						"aria-label": `Retirer ${p}`,
						className: "inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "h-4 w-4",
							"aria-hidden": true
						})
					})]
				}, p))
			}),
			!full && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: `${id}-input`,
					"aria-describedby": `${id}-help`,
					value: draft,
					maxLength: 30,
					onChange: (e) => {
						setDraft(e.target.value);
						setMessage(null);
					},
					onKeyDown: (e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							add();
						}
					},
					placeholder: "Par exemple : céramique",
					className: "min-h-12 min-w-0 flex-1 rounded-xl border border-field bg-background px-3.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void add(),
					disabled: busy || !draft.trim(),
					className: "min-h-12 shrink-0 rounded-xl border border-border bg-card px-4 text-[15px] font-medium disabled:opacity-50",
					children: busy ? "…" : "Ajouter"
				})]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-muted-foreground",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRole, { roles: ["public"] })
		]
	});
};
var HintBubble = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
	className: "text-sm italic mt-1.5 text-muted-foreground",
	children
});
function placeStatusMessage(status) {
	if (status === "country_mismatch") return {
		title: "Votre pays ne correspond pas à votre commune",
		body: "Tant que ce n'est pas corrigé, vous n'apparaissez pas auprès des membres près de chez vous. Si vous vivez en France, choisissez « Je vis en France » puis votre commune ; sinon, indiquez votre ville à l'étranger."
	};
	if (status === "foreign_city") return {
		title: "Votre ville ne correspond pas à votre code postal",
		body: "Tant que ce n'est pas corrigé, vous n'apparaissez pas auprès des membres près de chez vous. Si vous vivez à l'étranger, choisissez « Je vis à l'étranger » ; sinon, choisissez votre commune dans la liste de votre code postal."
	};
	return null;
}
/**
* Lot G2 : bandeau au-dessus des champs de lieu quand geocode-profile a relevé
* un lieu incohérent (profiles.place_status). Lecture par le cache du profil
* (src/lib/myProfile.ts), aucune lecture de plus.
*/
var PlaceMismatchNotice = () => {
	const { user } = useAuth();
	const userId = user?.id ?? null;
	const { data: status } = useQuery({
		queryKey: ["place-status", userId],
		enabled: !!userId,
		queryFn: async () => userId ? (await fetchMyProfile(userId)).data?.place_status ?? null : null
	});
	const message = placeStatusMessage(status);
	if (!message) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"data-testid": "place-mismatch-notice",
		className: "flex gap-3 rounded-card border border-field bg-muted/40 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinOff, {
			className: "h-5 w-5 shrink-0 text-primary",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-foreground",
				children: message.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: message.body
			})]
		})]
	});
};
var normalize = (o) => typeof o === "string" ? {
	value: o,
	label: o
} : o;
/**
* Choix unique en pastilles, sémantique radiogroup.
* À utiliser pour toute question à réponse unique : un ChipSelect
* (multi-sélection) sur une donnée mono-valeur induit l'utilisateur en erreur.
*/
var RadioChipGroup = ({ options, value, onChange, className, ariaLabelledBy, ariaLabel, disabled = false }) => {
	const items = options.map(normalize);
	const selectedIndex = Math.max(0, items.findIndex((o) => o.value === value));
	const handleKeyDown = (e, index) => {
		if (disabled) return;
		let next = -1;
		if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % items.length;
		if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
		if (next === -1) return;
		e.preventDefault();
		onChange(items[next].value);
		e.currentTarget.closest("[role=\"radiogroup\"]")?.querySelectorAll("[role=\"radio\"]")[next]?.focus();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-labelledby": ariaLabelledBy,
		"aria-label": ariaLabelledBy ? void 0 : ariaLabel,
		className: cn("flex flex-wrap gap-2", className),
		children: items.map((option, index) => {
			const isSelected = option.value === value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "radio",
				"aria-checked": isSelected,
				tabIndex: index === selectedIndex ? 0 : -1,
				onClick: () => onChange(isSelected ? "" : option.value),
				onKeyDown: (e) => handleKeyDown(e, index),
				disabled,
				className: cn("inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full text-sm font-medium transition-all border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", disabled && "opacity-50 cursor-not-allowed", isSelected ? "bg-pastel-sage text-pastel-sage-ink border-primary gap-1.5" : "bg-background text-foreground border-border hover:border-primary/50"),
				children: [isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
					className: "h-4 w-4 shrink-0",
					"aria-hidden": true
				}), option.label]
			}, option.value);
		})
	});
};
var deptLabel = (code) => DEPT_NAMES[code] ? `${code} ${DEPT_NAMES[code]}` : code;
/**
* Déclaration de bénévolat en association animalière.
*
* Bloc autonome, identique sur les deux profils. Il lit et écrit sa propre
* ligne dans `volunteer_availability`, en dehors du formulaire de profil :
* la déclaration reste ainsi strictement hors du barème de complétion.
* La donnée reste privée, rien n'est exposé publiquement à ce stade.
*/
var VolunteerAvailabilityBlock = ({ userId, postalCode, activeRole }) => {
	const [row, setRow] = (0, import_react.useState)(EMPTY_VOLUNTEER_AVAILABILITY);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const profileDept = (0, import_react.useMemo)(() => getDeptCode(postalCode ?? null), [postalCode]);
	(0, import_react.useEffect)(() => {
		if (!userId) {
			setLoading(false);
			return;
		}
		let cancelled = false;
		const load = async () => {
			const { data } = await supabase.from("volunteer_availability").select("available, structure_types, skills, departments, frequency, current_association").eq("user_id", userId).maybeSingle();
			if (cancelled) return;
			if (data) setRow({
				available: !!data.available,
				structure_types: data.structure_types ?? [],
				skills: data.skills ?? [],
				departments: data.departments ?? [],
				frequency: data.frequency ?? null,
				current_association: data.current_association ?? null
			});
			setLoading(false);
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [userId]);
	const patch = (0, import_react.useCallback)((partial) => {
		setRow((prev) => ({
			...prev,
			...partial
		}));
	}, []);
	const onToggleAvailable = (checked) => {
		patch({
			available: checked,
			departments: checked && row.departments.length === 0 && profileDept ? [profileDept] : row.departments
		});
	};
	const handleSave = async () => {
		if (!userId) return;
		setSaving(true);
		let ownerId = userId;
		try {
			const sessionResult = await supabase.auth?.getSession?.();
			let session = sessionResult?.data?.session ?? null;
			if (!session?.user?.id) session = (await supabase.auth?.refreshSession?.())?.data?.session ?? null;
			if (session?.user?.id) ownerId = session.user.id;
			else if (sessionResult) {
				setSaving(false);
				toast({
					title: "Session expirée",
					description: "Reconnectez vous, puis enregistrez à nouveau, votre saisie reste affichée.",
					variant: "destructive"
				});
				return;
			}
		} catch {}
		const { error } = await supabase.from("volunteer_availability").upsert({
			user_id: ownerId,
			available: row.available,
			structure_types: row.structure_types,
			skills: row.skills,
			departments: row.departments,
			frequency: row.frequency,
			current_association: row.current_association
		}, { onConflict: "user_id" });
		setSaving(false);
		if (error) {
			toast({
				title: "Enregistrement à reprendre",
				description: "Réessayez dans un instant, votre saisie reste affichée.",
				variant: "destructive"
			});
			return;
		}
		trackEvent("volunteer_availability_saved", { metadata: {
			active_role: activeRole,
			structure_types_count: row.structure_types.length,
			skills_count: row.skills.length
		} });
		toast({ title: "Déclaration enregistrée" });
	};
	const availableDepts = (0, import_react.useMemo)(() => Object.keys(DEPT_NAMES).filter((c) => !row.departments.includes(c)), [row.departments]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8 pt-8 border-t border-border",
		"aria-labelledby": "volunteer-availability-title",
		"data-testid": "volunteer-availability-block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				id: "volunteer-availability-title",
				className: "font-heading text-lg font-semibold",
				children: "Bénévolat en association animalière"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					id: "volunteer-available",
					checked: row.available,
					disabled: loading,
					onCheckedChange: (v) => onToggleAvailable(v === true),
					className: "mt-1"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "volunteer-available",
					className: "text-sm leading-6 cursor-pointer",
					children: VOLUNTEER_CHECKBOX_LABEL
				})]
			}),
			row.available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "volunteer-structures-label",
						className: "text-sm font-medium mb-2",
						children: "Le type de structure que j'aimerais aider"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						options: [...VOLUNTEER_STRUCTURE_TYPES],
						selected: row.structure_types,
						onChange: (v) => patch({ structure_types: v }),
						ariaLabelledBy: "volunteer-structures-label"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "volunteer-skills-label",
						className: "text-sm font-medium mb-2",
						children: "Ce que je peux apporter"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipSelect, {
						options: [...VOLUNTEER_SKILLS],
						selected: row.skills,
						onChange: (v) => patch({ skills: v }),
						ariaLabelledBy: "volunteer-skills-label"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "volunteer-frequency-label",
						className: "text-sm font-medium mb-2",
						children: "À quel rythme"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioChipGroup, {
						options: [...VOLUNTEER_FREQUENCIES],
						value: row.frequency ?? "",
						onChange: (v) => patch({ frequency: v || null }),
						ariaLabelledBy: "volunteer-frequency-label"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: "volunteer-departments-label",
							className: "text-sm font-medium mb-2",
							children: "Mes départements"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "group",
							"aria-labelledby": "volunteer-departments-label",
							className: "flex flex-wrap gap-2",
							children: row.departments.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => patch({ departments: row.departments.filter((d) => d !== code) }),
								"aria-pressed": true,
								className: "inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full text-sm font-medium border bg-primary text-primary-foreground border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
								children: deptLabel(code)
							}, code))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 max-w-xs",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: "",
								onValueChange: (code) => patch({ departments: [...row.departments, code] }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "min-h-[44px]",
									"aria-label": "Ajouter un département",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Ajouter un département" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {
									className: "max-h-72",
									children: availableDepts.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: code,
										children: deptLabel(code)
									}, code))
								})]
							})
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "volunteer-association",
							className: "text-sm font-medium",
							children: "Une association où je suis déjà bénévole"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "volunteer-association",
							className: "mt-2 min-h-[44px]",
							value: row.current_association ?? "",
							onChange: (e) => patch({ current_association: e.target.value || null }),
							placeholder: "Nom de l'association"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-muted-foreground",
				children: VOLUNTEER_WAITING_SENTENCE
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					onClick: handleSave,
					disabled: saving || loading || !userId,
					className: "min-h-[44px]",
					children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						className: "h-4 w-4 animate-spin mr-2",
						"aria-hidden": "true"
					}), "Enregistrer ma déclaration"]
				})
			})
		]
	});
};
var ProfileSidebar = ({ firstName, city, avatarUrl, completion, sections, activeSection, dirtySection, onSectionClick, publicProfileUrl, role, isFounder, scoreBreakdown, trustSlot, missingScoreItems }) => {
	const [expandedMissing, setExpandedMissing] = (0, import_react.useState)({});
	const [scoreOpen, setScoreOpen] = (0, import_react.useState)(false);
	const toggleExpanded = (id) => (e) => {
		e.stopPropagation();
		setExpandedMissing((prev) => ({
			...prev,
			[id]: !prev[id]
		}));
	};
	const displayName = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase() : "Votre profil";
	const isVisible = completion >= 40;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
		delayDuration: 200,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "w-full lg:w-[280px] lg:sticky lg:top-24 lg:self-start space-y-4 shrink-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:hidden space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
										className: "h-9 w-9 border border-border",
										children: [avatarUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
											src: avatarUrl,
											alt: displayName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
											className: "text-sm font-semibold bg-muted",
											children: firstName ? firstName.charAt(0).toUpperCase() : "?"
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-foreground leading-tight truncate",
										children: displayName
									}), city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground leading-tight truncate",
										children: city
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: cn("shrink-0 inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-1 tabular-nums", isVisible ? "bg-primary/10 text-primary" : "bg-warning-soft text-warning-foreground border border-warning-border"),
									children: [completion, "%"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1.5 rounded-full bg-muted overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary rounded-full transition-all duration-500",
									style: { width: `${completion}%` },
									role: "progressbar",
									"aria-valuenow": completion,
									"aria-valuemin": 0,
									"aria-valuemax": 100,
									"aria-label": `Profil complété à ${completion}%`
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-muted-foreground",
								children: isVisible ? `Visible par les ${role === "sitter" ? "propriétaires" : "gardiens"}` : `Complétez jusqu'à 40% pour rendre votre profil visible`
							})]
						}),
						missingScoreItems && missingScoreItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-card/60 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase tracking-wide text-muted-foreground mb-1.5",
								children: "Pour aller plus loin"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
								children: missingScoreItems.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-baseline justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground/80 leading-snug",
										children: it.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums text-muted-foreground shrink-0",
										children: ["+", it.points]
									})]
								}, it.key))
							})]
						}),
						scoreBreakdown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border overflow-hidden",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setScoreOpen((v) => !v),
								className: "flex items-center justify-between w-full px-3 py-2.5 text-left min-h-[44px]",
								"aria-expanded": scoreOpen,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium text-foreground",
									children: "Détail du score"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
									className: cn("h-4 w-4 text-muted-foreground transition-transform duration-200", scoreOpen && "rotate-180"),
									"aria-hidden": true
								})]
							}), scoreOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "border-t border-border",
								children: scoreBreakdown
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden lg:block space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-center text-center space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
									className: "h-16 w-16 border border-border",
									children: [avatarUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
										src: avatarUrl,
										alt: displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, {
										className: "text-base font-semibold bg-muted",
										children: firstName ? firstName.charAt(0).toUpperCase() : "?"
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base font-semibold text-foreground",
									children: displayName
								}), city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: city
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium text-muted-foreground uppercase tracking-wide",
									children: "Complétion du profil"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded-full bg-muted overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-primary rounded-full transition-all duration-500",
										style: { width: `${completion}%` },
										role: "progressbar",
										"aria-valuenow": completion,
										"aria-valuemin": 0,
										"aria-valuemax": 100,
										"aria-label": `Profil complété à ${completion}%`
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-semibold text-foreground",
									children: [completion, "% complété"]
								}),
								isVisible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-xs text-primary bg-primary/10 rounded-full px-2 py-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}),
										"Profil visible par les ",
										role === "sitter" ? "propriétaires" : "gardiens"
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-xs text-warning-foreground bg-warning-soft border border-warning-border rounded-full px-2 py-0.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}),
										"Profil non visible, complétez à ",
										40,
										"%"
									]
								})
							]
						}),
						missingScoreItems && missingScoreItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-card/60 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase tracking-wide text-muted-foreground mb-1.5",
								children: "Pour aller plus loin"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1.5",
								children: missingScoreItems.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-foreground/85 leading-snug",
											children: it.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tabular-nums text-muted-foreground shrink-0",
											children: ["+", it.points]
										})]
									}), it.hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-muted-foreground/80 mt-0.5",
										children: it.hint
									})]
								}, it.key))
							})]
						}),
						scoreBreakdown
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative lg:static -mr-4 lg:mr-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar pb-1 lg:pb-0 pr-8 lg:pr-0 -mx-1 px-1",
						"aria-label": "Sections du profil",
						children: sections.map((s) => {
							const isActive = activeSection === s.id;
							const isDirty = dirtySection === s.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onSectionClick(s.id),
								"aria-current": isActive ? "page" : void 0,
								className: cn("relative flex items-center gap-2.5 text-left rounded-lg px-3 transition-colors", "whitespace-nowrap lg:whitespace-normal lg:w-full shrink-0", "min-h-[44px] lg:min-h-0 lg:py-2", isActive && "bg-primary/10 border-l-2 border-primary", !isActive && "hover:bg-muted/50"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative shrink-0",
									children: [s.complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "h-4 w-4 text-primary",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold", isActive ? "border-primary text-primary" : "border-muted-foreground/40 text-muted-foreground"),
										"aria-hidden": "true",
										children: s.num
									}), isDirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-label": "Modifications non sauvegardées",
										className: "absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-warning ring-2 ring-background"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-medium text-foreground leading-tight",
											children: [s.label, s.optional && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-normal text-muted-foreground ml-1",
												children: "(optionnel)"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: cn("text-xs hidden lg:block mt-0.5", s.complete ? "text-primary" : "text-muted-foreground"),
											children: s.complete ? "Complété" : s.missingCount > 0 ? `${s.missingCount} point${s.missingCount > 1 ? "s" : ""} manquant${s.missingCount > 1 ? "s" : ""}` : s.subtitle
										}),
										!s.complete && s.missingLabels && s.missingLabels.length > 0 && (() => {
											const labels = s.missingLabels;
											const isExpanded = !!expandedMissing[s.id];
											const hasMany = labels.length > 1;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "hidden lg:block mt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
													asChild: true,
													children: hasMany ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
														className: "text-[11px] text-warning-foreground leading-snug space-y-0.5",
														children: [(isExpanded ? labels : labels.slice(0, 2)).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
															className: "flex gap-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																"aria-hidden": true,
																children: "·"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "break-words",
																children: l
															})]
														}, l)), !isExpanded && labels.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
															className: "text-muted-foreground",
															children: "…"
														})]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-warning-foreground leading-snug break-words",
														children: ["Il manque : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: labels[0]
														})]
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
													side: "right",
													className: "max-w-[260px]",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
														className: "text-xs space-y-0.5",
														children: labels.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["· ", l] }, l))
													})
												})] }), hasMany && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: toggleExpanded(s.id),
													className: "text-[11px] text-primary hover:underline mt-0.5",
													children: isExpanded ? "Réduire" : `Voir tout (${labels.length})`
												})]
											});
										})()
									]
								})]
							}, s.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": true,
						className: "pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent lg:hidden"
					})]
				}),
				(() => {
					const active = sections.find((s) => s.id === activeSection);
					if (!active) return null;
					const labels = active.missingLabels ?? [];
					if (active.complete || labels.length === 0) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:hidden rounded-lg border border-warning-border bg-warning-soft px-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-medium text-warning-foreground flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
									className: "h-3 w-3 shrink-0",
									"aria-hidden": "true"
								}),
								active.label,
								" : ",
								labels.length,
								" point",
								labels.length > 1 ? "s" : "",
								" manquant",
								labels.length > 1 ? "s" : ""
							]
						}), labels.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1.5 text-xs text-warning-foreground/90 leading-snug",
							children: ["Il manque : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: labels[0]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-1.5 space-y-0.5",
							children: labels.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-xs text-warning-foreground/90 leading-snug",
								children: ["· ", l]
							}, l))
						})]
					});
				})(),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: publicProfileUrl,
					className: "flex items-center justify-center gap-2 border border-border rounded-full px-4 min-h-[44px] text-sm text-foreground hover:border-primary transition-colors w-full",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
						className: "h-3.5 w-3.5 shrink-0",
						"aria-hidden": "true"
					}), "Voir mon profil public"]
				}),
				trustSlot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden lg:block",
					children: trustSlot
				})
			]
		})
	});
};
/**
* Groupe de chaque critère du barème dans le panneau « Ce que mesure votre
* score » (lot SC1, 10/11/2026, arène claude/arene/2026-11-10-score-completion).
* Les points restent ceux de src/lib/profileCompletion.ts ; seul le rangement
* change. Gardien : rassure 65, matchs 20, entraide 15. Propriétaire :
* rassure 60, matchs 30, entraide 10.
*/
var SITTER_SCORE_GROUP = {
	location: "trust",
	avatar: "trust",
	bio: "trust",
	gallery: "trust",
	identity: "trust",
	lifestyle: "match",
	affinity: "match",
	competences: "help"
};
var OWNER_SCORE_GROUP = {
	location: "trust",
	avatar: "trust",
	bio: "trust",
	property_desc: "trust",
	gallery: "trust",
	identity: "trust",
	pet: "match",
	affinity: "match",
	owner_competences: "help"
};
var ICONS = {
	car: Car,
	clock: Clock,
	hand: HandHeart,
	heart: Heart,
	home: House,
	paw: PawPrint
};
var TONES = {
	sage: "bg-pastel-sage text-pastel-sage-ink",
	peach: "bg-pastel-peach text-pastel-peach-ink",
	honey: "bg-pastel-honey text-pastel-honey-ink",
	sky: "bg-pastel-sky text-pastel-sky-ink"
};
/** Pastille ronde d'icône en tête de bloc (design pastel, 10/11/2026). */
var SectionBadge = ({ icon, tone, size = 40, className }) => {
	const Icon = ICONS[icon];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": true,
		className: cn("inline-flex shrink-0 items-center justify-center rounded-full", size === 40 ? "h-10 w-10" : size === 36 ? "h-9 w-9" : "h-8 w-8", TONES[tone], className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: size === 32 ? "h-4 w-4" : "h-5 w-5" })
	});
};
var SCORE_GROUP_ORDER = [
	"trust",
	"match",
	"help"
];
/** Couleur de chaque groupe (design pastel du 10/11/2026). */
var SCORE_GROUP_TONE = {
	trust: {
		box: "bg-pastel-peach",
		ink: "text-pastel-peach-ink",
		bar: "bg-pastel-peach-mid",
		icon: "heart"
	},
	match: {
		box: "bg-pastel-sage",
		ink: "text-pastel-sage-ink",
		bar: "bg-pastel-sage-mid",
		icon: "paw"
	},
	help: {
		box: "bg-pastel-honey",
		ink: "text-pastel-honey-ink",
		bar: "bg-pastel-honey-mid",
		icon: "hand"
	}
};
var Mark = ({ ok }) => ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	"aria-hidden": true,
	className: "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" })
}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	"aria-hidden": true,
	className: "mt-0.5 inline-block h-6 w-6 shrink-0 rounded-full border-2 border-dashed border-muted-foreground/40"
});
var Row = ({ c }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
	className: "flex items-start gap-3 py-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { ok: c.ok }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex-1 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[15px] leading-snug text-foreground",
				children: [c.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: c.ok ? ", fait" : ", à compléter"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("text-sm tabular-nums shrink-0", c.ok ? "text-primary font-semibold" : "text-muted-foreground"),
				children: c.ok ? `+${c.points}` : `${c.points} pts`
			})]
		}), c.hint && !c.ok && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[13px] text-muted-foreground mt-0.5",
			children: c.hint
		})]
	})]
});
var SignalRow = ({ s }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
	className: "flex items-start gap-3 py-2",
	"data-testid": "match-signal",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { ok: s.ok }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex-1 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[15px] leading-snug text-foreground",
			children: [s.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: s.ok ? ", répondu" : ", à compléter"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[13px] text-muted-foreground mt-0.5",
			children: s.effect
		})]
	})]
});
var sumOf = (criteria, onlyOk) => criteria.reduce((s, c) => s + (!onlyOk || c.ok ? c.points : 0), 0);
var ScoreBreakdown = ({ role, total, savedTotal, groups, matchSignals = [], footnote, defaultOpen = false, isDirty = false, onReset }) => {
	const [open, setOpen] = (0, import_react.useState)(defaultOpen);
	const ordered = SCORE_GROUP_ORDER.map((id) => groups.find((g) => g.id === id)).filter((g) => !!g && (g.criteria.length > 0 || g.id === "match" && matchSignals.length > 0));
	const previewTotal = total;
	const referenceTotal = savedTotal ?? total;
	const delta = previewTotal - referenceTotal;
	const showPreview = isDirty && delta !== 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-[20px] border bg-card overflow-hidden transition-colors", showPreview ? "border-primary/40 shadow-sm" : "border-border"),
		children: [
			showPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 px-3 py-2 bg-primary/5 border-b border-primary/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
						className: "h-3.5 w-3.5 text-primary shrink-0",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-foreground truncate",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Aperçu\xA0: "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums font-medium",
								children: referenceTotal
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: " puis "
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("tabular-nums font-semibold", delta > 0 ? "text-primary" : "text-destructive"),
								children: previewTotal
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: cn("ml-1.5 text-[11px] tabular-nums", delta > 0 ? "text-primary" : "text-destructive"),
								children: [
									"(",
									delta > 0 ? "+" : "",
									delta,
									")"
								]
							})
						]
					})]
				}), onReset && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onReset,
					className: "inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0",
					"aria-label": "Annuler les modifications non sauvegardées",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
						className: "h-3 w-3",
						"aria-hidden": true
					}), "Réinitialiser"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setOpen(!open),
				className: "w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-muted/40 transition-colors min-h-11",
				"aria-expanded": open,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
						className: "h-4 w-4 text-primary shrink-0",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-foreground truncate",
						children: "Ce que mesure votre score"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("h-3.5 w-3.5 text-muted-foreground shrink-0 transition-transform", open && "rotate-180") })]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3 pb-3 pt-1 space-y-3.5 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground leading-snug pt-2",
						children: showPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Aperçu du score si vous sauvegardez maintenant\xA0:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-foreground tabular-nums",
								children: [previewTotal, "/100"]
							}),
							".",
							" ",
							"Score actuellement enregistré\xA0:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [referenceTotal, "/100"]
							}),
							"."
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Votre score (",
							previewTotal,
							"/100) suit le barème ",
							role === "sitter" ? "Gardien" : "Propriétaire",
							", en trois parts.",
							savedTotal !== void 0 && savedTotal !== previewTotal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground/80",
								children: [
									"Dernière valeur enregistrée\xA0: ",
									savedTotal,
									"/100."
								]
							})] })
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "img",
						"aria-label": ordered.map((g) => `${g.title} ${sumOf(g.criteria, true)} sur ${sumOf(g.criteria, false)}`).join(", "),
						className: "flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted",
						"data-testid": "score-bar",
						children: ordered.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: SCORE_GROUP_TONE[g.id].bar,
							style: { width: `${sumOf(g.criteria, true)}%` }
						}, g.id))
					}),
					ordered.map((g) => {
						const tone = SCORE_GROUP_TONE[g.id];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"data-testid": `score-group-${g.id}`,
							className: cn("rounded-[18px] px-3 pt-3 pb-1.5", tone.box),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 pb-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBadge, {
										icon: tone.icon,
										tone: g.id === "trust" ? "peach" : g.id === "match" ? "sage" : "honey",
										size: 32,
										className: "bg-card"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: cn("flex-1 text-[15px] font-semibold leading-snug", tone.ink),
										children: g.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: cn("text-sm font-semibold tabular-nums shrink-0", tone.ink),
										children: [
											sumOf(g.criteria, true),
											"/",
											sumOf(g.criteria, false)
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mb-1.5 rounded-[14px] bg-card px-3 py-1",
								children: [g.criteria.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { c }, c.label)), g.id === "match" && matchSignals.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalRow, { s }, s.label))]
							})]
						}, g.id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] text-muted-foreground leading-snug pt-1",
						children: footnote
					})
				]
			})
		]
	});
};
/**
* Bandeau de progression intégré en HAUT de la save bar mobile.
* Affiche la barre fine, les items manquants NOMMÉS avec leurs points,
* et le CTA "Compléter". Nommer les items est le seul objet de ce bandeau :
* dire quoi faire, sans jamais suggérer que l'on peut s'en passer.
*
* Caché sur desktop (sidebar déjà visible avec ScoreBreakdown + lien public).
*/
var ProfileProgressStrip = (0, import_react.memo)(({ completion, nextIncomplete, onJumpToSection, publicProfileUrl, totalRemaining, missingScoreItems }) => {
	const pct = Math.max(0, Math.min(100, completion));
	const isComplete = pct >= 100 || !nextIncomplete;
	const hasNamedItems = (missingScoreItems?.length ?? 0) > 0;
	if (totalRemaining !== void 0 && totalRemaining < 2 && !hasNamedItems) return null;
	const named = (missingScoreItems ?? []).slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lg:hidden border-b border-border bg-muted/30",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-1 bg-muted overflow-hidden",
			role: "progressbar",
			"aria-valuenow": pct,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-label": `Profil complété à ${pct} pourcent`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-primary transition-all duration-500 ease-out",
				style: { width: `${pct}%` }
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 py-2 space-y-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm font-semibold text-foreground tabular-nums",
							children: [pct, "%"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground truncate",
							children: isComplete ? "Profil complet, visibilité maximale" : totalRemaining !== void 0 ? `${totalRemaining} item${totalRemaining > 1 ? "s" : ""} à compléter` : `Suivant : ${nextIncomplete.label}`
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [publicProfileUrl && publicProfileUrl !== "#" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: publicProfileUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1 rounded-full border border-border bg-background text-foreground/80 text-xs font-medium px-2.5 py-1.5 hover:bg-muted active:scale-95 transition-all",
						"aria-label": "Voir mon profil public dans un nouvel onglet",
						title: "Aperçu profil public",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden xs:inline",
							children: "Aperçu"
						})]
					}), !isComplete && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onJumpToSection?.(nextIncomplete.id),
						className: "inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 hover:opacity-90 active:scale-95 transition-all",
						"aria-label": `Aller à la section ${nextIncomplete.label}`,
						children: ["Compléter", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {
							className: "h-3 w-3 rotate-45",
							"aria-hidden": "true"
						})]
					})]
				})]
			}), named.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-1.5",
				"data-testid": "profile-missing-items",
				children: named.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "inline-flex items-baseline gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate max-w-[46vw]",
						children: it.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums text-foreground/70",
						children: ["+", it.points]
					})]
				}, it.key))
			})]
		})]
	});
});
ProfileProgressStrip.displayName = "ProfileProgressStrip";
var identityCtaHref = (source) => `/settings?section=security&src=${source}`;
var TrustProfile = ({ emailVerified, identityVerified, hasAvatar, profileCompletion, hasFirstActivity, role }) => {
	const steps = [
		{
			label: "Email vérifié",
			done: emailVerified
		},
		{
			label: "Identité vérifiée",
			done: identityVerified,
			action: !identityVerified ? identityCtaHref("trust_profile") : void 0
		},
		{
			label: "Photo de profil ajoutée",
			done: hasAvatar
		},
		{
			label: `Profil complété à 40%+`,
			done: profileCompletion >= 40
		},
		{
			label: role === "owner" ? "Première annonce publiée" : "Première garde réalisée",
			done: hasFirstActivity
		}
	];
	const completedCount = steps.filter((s) => s.done).length;
	const percent = Math.round(completedCount / steps.length * 100);
	const allDone = completedCount === steps.length;
	const pendingSteps = steps.filter((s) => !s.done);
	const doneSteps = steps.filter((s) => s.done);
	const [open, setOpen] = (0, import_react.useState)(!allDone);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-xl border border-border p-5 space-y-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
			open,
			onOpenChange: setOpen,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
				className: "w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: `h-5 w-5 ${allDone ? "text-success" : "text-primary"}` }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-heading text-base font-semibold",
							children: "Profil de confiance"
						}),
						allDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-success font-medium",
							children: "Complet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-auto flex items-center gap-1.5 text-xs text-muted-foreground font-medium",
							children: [
								completedCount,
								"/5",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}` })
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
					value: percent,
					className: "h-2 mt-3"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleContent, {
				className: "mt-4 space-y-4",
				children: [
					pendingSteps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2",
						children: pendingSteps.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-4 w-4 text-muted-foreground/40 shrink-0" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: step.label
								}),
								step.action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "link",
									size: "sm",
									className: "h-auto p-0 text-xs ml-auto",
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: step.action,
										children: "Vérifier"
									})
								})
							]
						}, i))
					}),
					doneSteps.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Collapsible, {
						defaultOpen: !allDone && doneSteps.length <= 2,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CollapsibleTrigger, {
							className: "flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-3 w-3" }),
								doneSteps.length,
								" étape",
								doneSteps.length > 1 ? "s" : "",
								" validée",
								doneSteps.length > 1 ? "s" : ""
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CollapsibleContent, {
							className: "mt-2 space-y-2",
							children: doneSteps.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-foreground",
									children: step.label
								})]
							}, i))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground italic leading-relaxed",
						children: "Ces cinq étapes montrent ce que vous avez déclaré et vérifié. Elles rassurent, sans garantir la fiabilité d'une garde : vos échanges et votre rencontre la complètent. Distinct de la complétion du profil (sur 100) et de l'affinité."
					})
				]
			})]
		})
	});
};
/**
* Lot LIS6 (14/12/2026, maquettes « Profil · après (sommaire) » et « Vos animaux · après »
* de la section v5 du canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Oui » de Jérémie) :
* au téléphone, avec l'allure « pinceau », le profil propriétaire s'ouvre sur un sommaire.
* Chaque rubrique ouvre son propre écran (?section=…), avec un retour « Mon profil ».
*/
var PROFILE_SECTION_TITLES = {
	identity: "Vous",
	housing: "Votre logement",
	animals: "Vos animaux",
	rules: "Ce que vous attendez",
	communication: "L'accueil du gardien",
	skills: "Vos savoir-faire",
	gallery: "Photos de la maison"
};
var SECTION_SUBS = {
	identity: "Photo, prénom, présentation",
	housing: "Type de logement, environnement",
	rules: "Rythme, règles, gardien idéal",
	communication: "Remise des clés, nouvelles, guide de la maison",
	skills: "Ce que vous proposez aux gens du coin"
};
/** Phrase d'une rubrique : ce qui manque, sinon ce qu'elle contient. */
function summarySub(id, missing, ctx) {
	if (missing.length > 0) return `À compléter : ${missing.slice(0, 2).join(", ").toLowerCase()}`;
	if (id === "animals") return petNamesLine(ctx.petNames) || "Ajoutez vos animaux";
	if (id === "gallery") return ctx.galleryCount > 0 ? `${ctx.galleryCount} ${ctx.galleryCount > 1 ? "photos" : "photo"}` : "Ajoutez des photos";
	return SECTION_SUBS[id] ?? "";
}
/** Lot LIS16 (14/12/2026) : le profil gardien reçoit le même sommaire au téléphone. */
var SITTER_PROFILE_SECTION_TITLES = {
	identity: "Vous",
	sitter: "Pendant la garde",
	experience: "Les animaux que vous gardez",
	mobility: "Jusqu'où vous allez",
	gallery: "Vos gardes en photos",
	experiences: "Vos expériences ailleurs",
	skills: "Vos savoir-faire"
};
var SITTER_SECTION_SUBS = {
	identity: "Photo, prénom, présentation",
	sitter: "Votre rythme, vos préférences",
	experience: "Espèces, expérience, animaux déjà gardés",
	mobility: "Votre rayon, vos trajets",
	experiences: "Gardes faites hors de Guardiens",
	skills: "Coups de main, soins particuliers, formations"
};
function sitterSummarySub(id, missing, ctx) {
	if (missing.length > 0) return `À compléter : ${missing.slice(0, 2).join(", ").toLowerCase()}`;
	if (id === "gallery") return ctx.galleryCount > 0 ? `${ctx.galleryCount} ${ctx.galleryCount > 1 ? "photos" : "photo"}` : "Ajoutez des photos de vos gardes";
	return SITTER_SECTION_SUBS[id] ?? "";
}
function OwnerProfileSummary({ firstName, city, avatarUrl, score, sections, petNames, galleryCount, publicUrl, onOpen, role = "owner" }) {
	const sitter = role === "sitter";
	const titles = sitter ? SITTER_PROFILE_SECTION_TITLES : PROFILE_SECTION_TITLES;
	const subFor = (s) => sitter ? sitterSummarySub(s.id, s.missingLabels, { galleryCount }) : summarySub(s.id, s.missingLabels, {
		petNames,
		galleryCount
	});
	const isDone = (s) => s.complete || !s.optional && s.missingLabels.length === 0;
	const todo = sections.filter((s) => !s.optional && !isDone(s)).length;
	const name = formatFirstName(firstName);
	const status = todo === 0 ? "profil complet" : `${todo} ${todo > 1 ? "rubriques" : "rubrique"} à compléter`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 px-1 pb-10",
		"data-testid": "owner-profile-summary",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3.5",
				children: [avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: avatarImageUrl(avatarUrl, 128),
					alt: "",
					className: "h-16 w-16 shrink-0 rounded-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-16 w-16 shrink-0 rounded-full bg-muted",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-col gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "m-0 font-heading text-[26px] font-semibold leading-tight",
						children: name || "Mon profil"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[16px] text-muted-foreground",
						children: [[city, status].filter(Boolean).join(" · "), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sr-only",
							children: [
								", ",
								score,
								" %"
							]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: publicUrl,
				className: "flex min-h-[44px] items-center text-[17px] font-semibold text-primary underline underline-offset-4",
				children: sitter ? "Voir mon profil comme les propriétaires" : "Voir mon profil comme les gardiens"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "profil-rubriques",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "profil-rubriques",
					className: "m-0 mb-0.5 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]",
					children: sitter ? "Ce que les propriétaires voient" : "Ce que les gardiens voient"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "m-0 list-none p-0",
					children: sections.map((s, i) => {
						const done = isDone(s);
						const flag = !s.optional && !done;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: i < sections.length - 1 ? "border-b border-border" : void 0,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onOpen(s.id),
								"data-testid": `profile-summary-${s.id}`,
								className: "flex min-h-[72px] w-full items-center gap-3.5 py-2 text-left",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: flag ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBEBD3] text-[15px] font-bold text-[#8A5D3B]" : done ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" : "h-7 w-7 shrink-0 rounded-full border border-border",
										children: flag ? "!" : done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) : null
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex min-w-0 flex-1 flex-col gap-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[18px] font-semibold text-foreground",
											children: titles[s.id] ?? s.id
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[16px] leading-snug text-muted-foreground",
											children: subFor(s)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "h-[22px] w-[22px] shrink-0 text-muted-foreground",
										"aria-hidden": "true"
									})
								]
							})
						}, s.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "m-0 text-[16px] leading-relaxed text-muted-foreground",
				children: "Une rubrique à la fois : vous touchez, vous complétez, vous revenez ici."
			})
		]
	});
}
/** En-tête d'une rubrique au téléphone : retour « Mon profil », titre de la tâche. */
function ProfileSectionHeader({ id, onBack, role = "owner" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex flex-col gap-2",
		"data-testid": "profile-section-header",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onBack,
			className: "-ml-2 flex min-h-[48px] w-fit items-center gap-1 px-2 text-[17px] font-semibold text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
				className: "h-6 w-6",
				"aria-hidden": "true"
			}), "Mon profil"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "m-0 font-heading text-[28px] font-semibold leading-tight",
			children: (role === "sitter" ? SITTER_PROFILE_SECTION_TITLES : PROFILE_SECTION_TITLES)[id] ?? id
		})]
	});
}
//#endregion
export { PlaceMismatchNotice as a, ProfileSidebar as c, SITTER_SCORE_GROUP as d, ScoreBreakdown as f, VolunteerAvailabilityBlock as h, OwnerProfileSummary as i, RadioChipGroup as l, TrustProfile as m, OWNER_SCORE_GROUP as n, ProfileProgressStrip as o, SectionBadge as p, OtherPassionsField as r, ProfileSectionHeader as s, HintBubble as t, SCORE_GROUP_ORDER as u };
