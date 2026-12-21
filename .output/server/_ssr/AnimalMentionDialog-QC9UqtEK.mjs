import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AnimalMentionDialog-QC9UqtEK.js
var import_jsx_runtime = require_jsx_runtime();
var foldC = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019\u2018]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();
var TEXT_ANIMALS = [
	[/\byorkshires?\b/, "yorkshire"],
	[/\blabradors?\b/, "labrador"],
	[/\bgolden( retriever)?s?\b/, "golden retriever"],
	[/\bbergers?( allemands?| australiens?)?\b/, "berger"],
	[/\bchihuahuas?\b/, "chihuahua"],
	[/\bteckels?\b/, "teckel"],
	[/\bcaniches?\b/, "caniche"],
	[/\bbouledogues?\b/, "bouledogue"],
	[/\bcavaliers? king charles\b/, "cavalier king charles"],
	[/\bjack russell\b/, "jack russell"],
	[/\bchiots?\b/, "chiot"],
	[/\bchatons?\b/, "chaton"],
	[/\bchiens?\b|\bchiennes?\b|\btoutous?\b/, "chien"],
	[/\bchats?\b|\bchattes?\b|\bminous?\b/, "chat"],
	[/\bchevaux\b|\bcheval\b|\bponeys?\b|\bjuments?\b/, "cheval"],
	[/\bpoules?\b/, "poules"],
	[/\blapins?\b/, "lapin"],
	[/\bperroquets?\b|\boiseaux?\b|\bperruches?\b/, "oiseau"]
];
/** Animal cité dans le titre ou la description, le plus précis d'abord. */
function animalFromText(...texts) {
	const q = foldC(texts.filter(Boolean).join(" "));
	if (!q) return null;
	for (const [re, label] of TEXT_ANIMALS) if (re.test(q)) return label;
	return null;
}
[
	"EXEMPLES DE TON (lieux, dates et animaux entre crochets sont des places vides : ne reprends que ceux des faits de ce tour, jamais ceux des exemples) :",
	"1. Fiche d'annonce avec un yorkshire, question « Quel est le nom de votre village ? » : « La garde se trouve à [localisation de la fiche], du [dates de la fiche], avec un yorkshire de [âge] ans à la maison. À cet âge, un yorkshire apprécie surtout les siestes au chaud et les petits tours du jardin, je le comprends bien. Le nom exact du village, c'est le propriétaire qui vous le donnera : envoyez-lui votre candidature avec un message, il vous répondra. »",
	"2. Question « Comment supprimer la photo de ma maison ? » : « Les photos de votre logement se gèrent à un seul endroit, la Galerie de votre profil propriétaire. Chacune s'y remplace ou s'y supprime, et si c'était la couverture de votre annonce, la suivante prend sa place. Une maison bien montrée, c'est comme une porte entrouverte : on a envie d'y passer la truffe. »",
	"3. Question « Je cherche une garde en Toscane » depuis l'espace propriétaire : « Il n'y a aucune garde en Italie aujourd'hui : Guardiens propose des gardes en France. Vous êtes dans votre espace propriétaire, qui montre vos propres annonces ; les gardes des autres membres vous attendent dans votre espace gardien. Côté France, il y a de belles balades à faire, j'en remue déjà la queue. »",
	"Dans ces exemples : une seule touche de chien, liée au sujet, jamais en ouverture ; prénom au plus une fois ; vouvoiement ; aucun tiret long."
].join("\n");
/**
* Détection d'incohérence « texte avec animaux, fiche sans animaux ».
*
* Contexte : jusqu'au 18/08/2026, un déclencheur serveur
* (trg_sits_exige_un_animal) REFUSAIT la publication d'une annonce sans
* animal. Il a été retiré par choix délibéré (migration 20260818073610,
* décision produit du 12/08/2026) : une garde sans animaux est légitime,
* Guardiens est du house-sitting. Ce retrait n'est pas un bug.
*
* Cette détection remplace le blocage par un SIGNAL (décision du 20/08/2026)
* : si le titre ou les descriptions parlent d'animaux alors que la fiche ne
* contient aucun animal, le formulaire propose au propriétaire de les
* ajouter en un clic, au moment de publier. S'il publie quand même, il
* publie. La règle ne bloque JAMAIS la publication.
*
* Cas concret à l'origine : annonce 5ff70ad0, publiée le 18/08/2026 à 08:15,
* 39 minutes après le retrait du garde-fou serveur, avec un titre parlant
* d'animaux et une fiche sans aucun animal.
*/
var SPECIES_RX = /\b(chats?|chatons?|chien(ne)?s?|chiots?|cheval|chevaux|poney|poneys|poules?|coqs?|lapins?|hamsters?|cochons?\s+d['’]inde|furets?|oiseaux?|poissons?|tortues?|rongeurs?|nac|animaux|animal)\b/i;
/** Vrai si le texte publié mentionne au moins un animal. */
var sitTextMentionsAnimals = (input) => {
	const text = `${input.title ?? ""} ${input.absenceReason ?? ""} ${input.sitterExpectations ?? ""} ${input.specificExpectations ?? ""}`;
	if (!text.trim()) return false;
	return SPECIES_RX.test(text);
};
/**
* Vrai quand le signal doit apparaître : le texte parle d'animaux et la
* fiche n'en contient aucun. Signal uniquement, jamais un blocage.
*/
var shouldPromptAnimalMention = (input, petCount) => petCount === 0 && sitTextMentionsAnimals(input);
/**
* Lot L4 : annonce PUBLIÉE sans fiche animal alors que le texte en cite un.
* Renvoie le libellé à présenter (« yorkshire », « chien »), ou null.
* Générique, jamais codé pour une annonce.
*/
var animalToPresent = (input, petCount) => {
	if (input.status !== "published" || petCount !== 0) return null;
	const named = animalFromText(input.title, input.absenceReason, input.sitterExpectations, input.specificExpectations);
	if (named) return named;
	return sitTextMentionsAnimals(input) ? "animal" : null;
};
var presentAnimalTitle = (animal) => `Présentez votre ${animal} aux gardiens`;
/**
* Signal « texte avec animaux, fiche sans animaux » au moment de publier.
*
* Jamais bloquant (règle : src/lib/sitAnimalMention.ts, décision du
* 20/08/2026). Une garde sans animaux est légitime : le propriétaire peut
* ajouter ses animaux en un clic ou publier quand même. Fermer la fenêtre
* sans choisir ramène au formulaire, rien n'est publié.
*/
var AnimalMentionDialog = ({ open, onOpenChange, onAddPets, onPublishAnyway }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open,
	onOpenChange,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "sm:max-w-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
			className: "font-heading text-lg",
			children: "Votre texte parle d'animaux, votre fiche n'en contient aucun"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
			className: "text-sm",
			children: "Une garde sans animaux est tout à fait possible. Si des animaux vivent bien chez vous, ajoutez-les à votre fiche : les gardiens sauront précisément qui ils garderont."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-2 pt-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: onAddPets,
				children: "Ajouter mes animaux"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: onPublishAnyway,
				children: "Publier quand même"
			})]
		})]
	})
});
//#endregion
export { shouldPromptAnimalMention as i, animalToPresent as n, presentAnimalTitle as r, AnimalMentionDialog as t };
