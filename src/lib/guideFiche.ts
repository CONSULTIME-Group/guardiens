/**
 * Lot GUIDE2 (12/12/2026, maquette « Guide de ville v4 », « go » de Jérémie) :
 * la fiche des règles en tête d'un guide. Chaque point à retenir d'un guide
 * refondu devient une ligne « libellé, texte » : le libellé est ce qui précède
 * les deux-points. Un guide au gabarit d'origine affiche sa règle de laisse.
 */
export interface FicheRow {
  label: string;
  text: string;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function guideFiche(keyPoints: readonly string[] | undefined, leashRule: string | null | undefined): FicheRow[] {
  if (keyPoints && keyPoints.length > 0) {
    return keyPoints.slice(0, 5).map((k) => {
      const cut = k.indexOf(" : ");
      if (cut > 0 && cut <= 34) return { label: k.slice(0, cut), text: cap(k.slice(cut + 3)) };
      return { label: "À retenir", text: k };
    });
  }
  return leashRule ? [{ label: "Laisse", text: leashRule }] : [];
}

/** « parcs, aires canines et règles » devient « Parcs, aires canines et règles ». */
export function guideSubtitle(rest: string): string {
  return cap(rest.trim());
}
