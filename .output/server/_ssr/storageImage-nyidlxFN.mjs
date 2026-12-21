//#region node_modules/.nitro/vite/services/ssr/assets/storageImage-nyidlxFN.js
/**
* Réécriture d'une URL Supabase Storage vers l'endpoint de transformation
* d'image, afin de servir une largeur adaptée à l'affichage réel plutôt que
* l'original téléversé.
*
* Règle de prudence : toute URL qui n'est pas une URL publique du storage de
* ce projet (asset importé, URL externe, valeur vide) est retournée telle
* quelle. Aucune image qui fonctionne aujourd'hui ne peut casser.
*/
var PUBLIC_OBJECT_SEGMENT = "/storage/v1/object/public/";
var PUBLIC_RENDER_SEGMENT = "/storage/v1/render/image/public/";
function storageImageUrl(url, { width, height, quality = 75, resize = "cover" }) {
	if (!url) return "";
	if (typeof url !== "string") return "";
	if (!url.includes(PUBLIC_OBJECT_SEGMENT)) return url;
	if (!/^https?:\/\//i.test(url)) return url;
	if (!/\.supabase\.co\//i.test(url)) return url;
	const [base, existingQuery] = url.split("?");
	const rewritten = base.replace(PUBLIC_OBJECT_SEGMENT, PUBLIC_RENDER_SEGMENT);
	const params = new URLSearchParams(existingQuery || "");
	params.set("width", String(Math.round(width)));
	if (height) params.set("height", String(Math.round(height)));
	params.set("quality", String(quality));
	params.set("resize", resize);
	return `${rewritten}?${params.toString()}`;
}
/**
* Construit un srcset à plusieurs largeurs, vide si l'URL n'est pas transformable.
* `ratio` (largeur / hauteur du cadre) est OBLIGATOIRE : sans lui, les URLs
* produites partiraient sans hauteur, donc déformées (même règle que
* storageImageUrl). L'appel échoue explicitement (undefined) plutôt que de
* produire silencieusement des URLs sans hauteur.
*/
function storageImageSrcSet(url, widths, quality = 75, ratio) {
	if (!url || !url.includes(PUBLIC_OBJECT_SEGMENT)) return void 0;
	if (!ratio || ratio <= 0) return void 0;
	return widths.map((w) => `${storageImageUrl(url, {
		width: w,
		quality,
		height: Math.round(w / ratio)
	})} ${w}w`).join(", ");
}
/**
* Raccourci avatar : le cadre de rendu est toujours carré et le recadrage
* cover centré côté serveur est visuellement équivalent au object-cover
* centré appliqué côté client. `size` = taille réelle du cadre en px CSS.
*
* Règle absolue, valable pour tout appel à storageImageUrl : toujours
* fournir width ET height. L'endpoint conserve la hauteur d'origine quand
* seule la largeur est demandée, l'image servie est alors déformée (et
* plus lourde que la version recadrée). Un appel avec width sans height
* n'est jamais acceptable, quel que soit le sujet de l'image.
*/
function avatarImageUrl(url, size, quality = 75) {
	return storageImageUrl(url, {
		width: size,
		height: size,
		quality
	});
}
//#endregion
export { storageImageSrcSet as n, storageImageUrl as r, avatarImageUrl as t };
