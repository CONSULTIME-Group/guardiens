// Lot SSR-B : deux mains ecrivent dans <head>. React y rend les balises du serveur (titre,
// description, canonique, donnees structurees) et les retirera lui-meme a la navigation suivante ;
// PageMeta et Head y ecrivent directement dans le navigateur. Si l'une de ces ecritures detache
// un noeud rendu par React, React echoue ensuite en voulant le retirer (« removeChild » sur un
// parent nul) et la page suivante ne s'affiche plus. Regle : on ne detache que ses propres
// noeuds ; un noeud venu d'ailleurs est neutralise sur place (il ne repond plus aux selecteurs).

const OWNED = "data-dom-owned";

/** A poser sur tout noeud cree a la main dans <head>. */
export function markHeadNodeOwned(node: Element): void {
  node.setAttribute(OWNED, "1");
}

/** Retire un noeud du <head> sans jamais detacher un noeud rendu par React. */
export function retireHeadNode(node: Element): void {
  if (node.hasAttribute(OWNED)) {
    node.remove();
    return;
  }
  node.removeAttribute("name");
  node.removeAttribute("property");
  node.removeAttribute("rel");
  node.removeAttribute("data-page-meta");
  node.removeAttribute("data-head-key");
  if (node.tagName === "SCRIPT") node.setAttribute("type", "text/plain");
}
