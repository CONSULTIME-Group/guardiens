/**
 * Lot LIS2 (13/12/2026, « Ok go » de Jérémie) : les liens d'action restés ronds.
 *
 * Environ 70 fichiers écrivent encore leur bouton principal à la main (Link ou a
 * en bg-primary, text-primary-foreground, rounded-full) au lieu du composant Button.
 * Plutôt que de toucher chaque fichier, l'allure « pinceau » les reconnaît dans la page
 * et leur pose data-look-btn="pinceau" et data-pinceau, comme Button le fait.
 * Ne tourne que quand l'allure est ouverte (aperçu ?pinceau=1, ou LOOK_LIVE).
 *
 * Écartés : pastilles et compteurs (moins de 40 px de haut), onglets, bascules et
 * éléments marqués courants, éléments positionnés (absolute, fixed, sticky : le trait
 * a besoin de position relative), libellés longs (le trait garde une ligne), admin
 * et inscription, et tout ce qui porte déjà data-look-btn (un data-look-btn="aucun"
 * posé à la main exclut un élément).
 */
import { PINCEAU_COURT_MAX } from "@/lib/lookPreview";

export const AUTO_MIN_HEIGHT = 40;
export const AUTO_MAX_CHARS = 28;

const REQUIRED = ["bg-primary", "text-primary-foreground", "rounded-full"];
const POSITIONED = ["absolute", "fixed", "sticky"];
const EXCLUDED_ZONES = '[role="tablist"],[role="radiogroup"],[role="menu"],[data-taille="fixe"],[data-registration],[data-look-auto="off"]';
const CANDIDATES = "a.bg-primary.rounded-full, button.bg-primary.rounded-full";

export type Measure = (el: HTMLElement) => number;
const domHeight: Measure = (el) => el.getBoundingClientRect().height;

/** Le libellé visible, espaces ramenés. */
export function actionLabel(el: HTMLElement): string {
  return (el.textContent || "").replace(/\s+/g, " ").trim();
}

export function isRoundPrimaryAction(el: HTMLElement, measure: Measure = domHeight): boolean {
  if (el.hasAttribute("data-look-btn")) return false;
  const cls = el.classList;
  if (!REQUIRED.every((c) => cls.contains(c))) return false;
  if (POSITIONED.some((c) => cls.contains(c))) return false;
  if (el.hasAttribute("aria-pressed") || el.hasAttribute("aria-selected") || el.hasAttribute("aria-current")) return false;
  const role = el.getAttribute("role");
  if (role && /^(tab|switch|menuitem|option|radio|checkbox)/.test(role)) return false;
  if (el.closest(EXCLUDED_ZONES)) return false;
  const label = actionLabel(el);
  if (label.length < 2 || label.length > AUTO_MAX_CHARS || !/\p{L}/u.test(label)) return false;
  return measure(el) >= AUTO_MIN_HEIGHT;
}

export function tagRoundActions(root: ParentNode, measure: Measure = domHeight): number {
  let n = 0;
  root.querySelectorAll<HTMLElement>(CANDIDATES).forEach((el) => {
    if (!isRoundPrimaryAction(el, measure)) return;
    el.setAttribute("data-look-btn", "pinceau");
    el.setAttribute("data-pinceau", actionLabel(el).length <= PINCEAU_COURT_MAX ? "court" : "long");
    el.setAttribute("data-look-auto", "1");
    n += 1;
  });
  return n;
}

/** Lance le repérage sur la page et à chaque ajout dans le DOM (regroupé par image). Rend la fonction d'arrêt. */
export function startLookAutoTag(doc: Document = document): () => void {
  if (typeof MutationObserver === "undefined" || !doc.body) return () => {};
  let queued = false;
  const run = () => {
    queued = false;
    try { tagRoundActions(doc.body); } catch { /* l'habit de toujours reste */ }
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    (doc.defaultView?.requestAnimationFrame ?? setTimeout)(run as () => void);
  };
  const obs = new MutationObserver(schedule);
  obs.observe(doc.body, { childList: true, subtree: true });
  schedule();
  return () => obs.disconnect();
}
