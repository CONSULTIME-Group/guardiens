//#region node_modules/.nitro/vite/services/ssr/assets/headDom-G1e2XmHs.js
var OWNED = "data-dom-owned";
/** A poser sur tout noeud cree a la main dans <head>. */
function markHeadNodeOwned(node) {
	node.setAttribute(OWNED, "1");
}
/** Retire un noeud du <head> sans jamais detacher un noeud rendu par React. */
function retireHeadNode(node) {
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
//#endregion
export { retireHeadNode as n, markHeadNodeOwned as t };
