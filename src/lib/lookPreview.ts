import { isValidElement, type ReactNode } from "react";

/**
 * Lot LIS1 (13/12/2026, audit claude/lots/audit-mobile-seniors-13-decembre-2026.md,
 * maquettes « Version retenue : le coup de pinceau, et l'hiver peint dans les pages »
 * du canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Parfait go » de Jérémie) :
 * nouvelle allure du site, posée sur html par data-look="pinceau".
 *  - texte plus grand (16 px au moins pour le courant), hors admin, inscription et hero,
 *    jugé à part depuis LIS1b (?texte=grand) ;
 *  - bouton principal en coup de pinceau d'aquarelle, bouton secondaire en lavis de sauge ;
 *  - en hiver, la neige peinte dans le bouton, le sol de neige au bas du hero,
 *    le lavis givré des cartes d'accueil, la branche et les flocons de l'accueil.
 *
 * Lot LIS4 (13/12/2026, 23 h 47, « Ok go » de Jérémie après la recette de LIS3 sur son téléphone) :
 * LOOK_LIVE ouvert, l'allure est servie à tous. ?pinceau=off la retire pour l'onglet (comparaison),
 * ?pinceau=1 la remet. Pour revenir au site d'avant pour tous, repasser LOOK_LIVE à faux.
 */
export const LOOK_LIVE = true;

export const LOOK_PREVIEW_KEY = "guardiens_look_preview";
export type LookPreview = "on" | "off";

export function readLookPreview(): LookPreview | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const param = new URLSearchParams(window.location.search).get("pinceau");
    if (param !== null) {
      const value: LookPreview = param === "off" || param === "0" ? "off" : "on";
      window.sessionStorage.setItem(LOOK_PREVIEW_KEY, value);
    }
    const stored = window.sessionStorage.getItem(LOOK_PREVIEW_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch {
    /* stockage indisponible : l'interrupteur décide */
  }
  return undefined;
}

export function lookActive(live: boolean = LOOK_LIVE, preview: LookPreview | undefined = readLookPreview()): boolean {
  if (preview === "on") return true;
  if (preview === "off") return false;
  return live;
}

/**
 * Lot LIS1b (13/12/2026, doute de Jérémie : « le texte plus grand, c'était bien avant ») :
 * le texte plus grand se juge à part du coup de pinceau. TEXTE_LIVE fermé,
 * aperçu par ?texte=grand, retrait par ?texte=off, posé par data-texte="grand".
 */
export const TEXTE_LIVE = false;
export const TEXTE_PREVIEW_KEY = "guardiens_texte_preview";

export function readTextePreview(): LookPreview | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const param = new URLSearchParams(window.location.search).get("texte");
    if (param !== null) {
      const value: LookPreview = param === "grand" || param === "1" ? "on" : "off";
      window.sessionStorage.setItem(TEXTE_PREVIEW_KEY, value);
    }
    const stored = window.sessionStorage.getItem(TEXTE_PREVIEW_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch {
    /* stockage indisponible : l'interrupteur décide */
  }
  return undefined;
}

export function texteActive(live: boolean = TEXTE_LIVE, preview: LookPreview | undefined = readTextePreview()): boolean {
  if (preview === "on") return true;
  if (preview === "off") return false;
  return live;
}

/** Pose ou retire data-look="pinceau" et data-texte="grand" sur html, avant le premier rendu. */
export function applyLook(doc: Document = document, active: boolean = lookActive(), grand: boolean = texteActive()): boolean {
  if (active) doc.documentElement.setAttribute("data-look", "pinceau");
  else doc.documentElement.removeAttribute("data-look");
  if (grand) doc.documentElement.setAttribute("data-texte", "grand");
  else doc.documentElement.removeAttribute("data-texte");
  return active;
}

/** Lecture côté composants : l'attribut posé par applyLook fait foi. */
export function isLookOn(): boolean {
  // Lot SSR-B : le serveur rend l'allure servie a tous (LOOK_LIVE), la racine pose le meme
  // attribut sur html. L'apercu par onglet (?pinceau=) reste une affaire de navigateur.
  if (typeof document === "undefined") return LOOK_LIVE;
  return document.documentElement.getAttribute("data-look") === "pinceau";
}

/** Au-delà de ce nombre de signes, le trait long ; en deçà, le trait court peint à part. */
export const PINCEAU_COURT_MAX = 14;

export function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement(node)) return nodeText((node.props as { children?: ReactNode }).children);
  return "";
}

export function pinceauShape(label: string): "court" | "long" {
  return label.replace(/\s+/g, " ").trim().length <= PINCEAU_COURT_MAX ? "court" : "long";
}

/** Attributs d'un lien qui porte l'action principale d'un écran. */
export function pinceauProps(label: ReactNode): { "data-look-btn": "pinceau"; "data-pinceau": "court" | "long" } {
  return { "data-look-btn": "pinceau", "data-pinceau": pinceauShape(nodeText(label)) };
}

/** Attributs d'un bouton secondaire en lavis de sauge. */
export function lavisProps(): { "data-look-btn": "lavis" } {
  return { "data-look-btn": "lavis" };
}

export const LOOK_ART = {
  neigeSol: "/look/neige-sol.webp",
  givrePanneau: "/look/givre-panneau.webp",
  sapin: { src: "/look/deco-sapin.webp", width: 240, height: 116 },
  flocons: { src: "/look/deco-flocons.webp", width: 208, height: 188 },
  branche: { src: "/look/deco-branche.webp", width: 240, height: 148 },
} as const;
