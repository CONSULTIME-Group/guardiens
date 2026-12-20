/**
 * Crédit des photos Wikimedia Commons des pages ville (20/12/2026). Les licences Creative
 * Commons demandent de citer l'auteur et la licence : la fiche Commons de l'image les donne,
 * le crédit y renvoie. Quand l'auteur et la licence sont connus ici, ils sont écrits en clair.
 */
const UPLOAD = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/;

/** Auteur et licence connus, par nom de fichier Commons (décodé). */
const KNOWN_CREDITS: Record<string, string> = {
  "01._Panorama_de_Lyon_pris_depuis_le_toit_de_la_Basilique_de_Fourvière.jpg": "Otourly, CC BY-SA 3.0",
};

export interface WikimediaCredit {
  /** Fiche de l'image sur Wikimedia Commons (auteur, licence, original). */
  href: string;
  label: string;
}

export function wikimediaCredit(url: string | null | undefined): WikimediaCredit | null {
  if (!url) return null;
  const m = url.match(UPLOAD);
  if (!m) return null;
  let name = m[1];
  try {
    name = decodeURIComponent(name);
  } catch {
    /* nom laissé tel quel */
  }
  const known = KNOWN_CREDITS[name];
  return {
    href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name)}`,
    label: known ? `${known}, Wikimedia Commons` : "Wikimedia Commons",
  };
}
