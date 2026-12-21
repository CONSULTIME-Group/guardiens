//#region node_modules/.nitro/vite/services/ssr/assets/coverPriority-Db9UEXY-.js
var RANK = {
	home_life: 0,
	garden: 0,
	neighborhood: 1,
	seasonal: 1,
	animals_life: 3
};
var coverRank = (category) => RANK[category ?? ""] ?? 2;
/** Trie une galerie selon la priorité de couverture (tri stable). */
function sortForCover(photos) {
	return photos.map((p, i) => ({
		p,
		i
	})).sort((a, b) => coverRank(a.p.category) - coverRank(b.p.category) || a.i - b.i).map(({ p }) => p);
}
/** Retourne l'URL de couverture la mieux placée, ou null. */
function pickPlaceCover(photos) {
	return sortForCover(photos.filter((p) => !!p?.photo_url))[0]?.photo_url ?? null;
}
/** Sous-ensemble sans photo d'animal (utilisé pour le scoring IA). */
function withoutAnimalPhotos(photos) {
	return photos.filter((p) => p?.category !== "animals_life");
}
//#endregion
export { sortForCover as n, withoutAnimalPhotos as r, pickPlaceCover as t };
