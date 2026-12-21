import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { r as normalizePhotos } from "./types-sDY5_M_u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/associationMedia-5Rp9PEpB.js
var import_jsx_runtime = require_jsx_runtime();
/**
* @param {{ description?: string | null }} association
* @returns {boolean}
*/
function isAssociationIndexable(association) {
	if (!association) return false;
	return (association.description || "").trim().length >= 150;
}
/** Rend la réponse en insérant le lien interne quand la question en porte un. */
var Answer = ({ item }) => {
	if (!item.link || !item.answer.includes(item.link.text)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: item.answer });
	const [before, after] = item.answer.split(item.link.text);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		before,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.link.to,
			className: "text-primary underline underline-offset-4",
			children: item.link.text
		}),
		after
	] });
};
function AssociationFaq({ items, title = "Questions fréquentes", className = "" }) {
	if (items.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `mt-10 ${className}`,
		"aria-labelledby": "association-faq-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "association-faq-title",
			className: "font-heading text-xl md:text-2xl font-semibold text-foreground",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
			type: "single",
			collapsible: true,
			className: "mt-4",
			children: items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
				value: `faq-${i}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
					className: "text-left text-sm md:text-base",
					children: item.question
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
					className: "text-sm leading-relaxed text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Answer, { item })
				})]
			}, item.question))
		})]
	});
}
/**
* Images publiques d'une association (lot SEO1 du 19/10/2026, règle rétablie
* par le lot ASSO-1 du 15/11/2026, décision de Jérémie : retour au 10/09).
*
* Photos et logo s'affichent tant que l'association n'a pas refusé. Un refus
* (consent_status « refused ») vide les deux dans la vue publique
* public_animal_associations, côté base : ce module affiche ce que la vue sert.
* photos_authorized (accord reçu, consent_status « granted ») ne gouverne plus
* l'affichage : il sert au badge « Fiche validée », au crédit des photos et à
* l'image de partage. Les images se chargent avec la politique de référent par
* défaut du navigateur : le site d'origine voit que la page Guardiens les affiche.
*/
function associationMedia(a) {
	if (!a) return {
		photos: [],
		logoUrl: null
	};
	return {
		photos: normalizePhotos(a.photos),
		logoUrl: a.logo_url || null
	};
}
//#endregion
export { associationMedia as n, isAssociationIndexable as r, AssociationFaq as t };
