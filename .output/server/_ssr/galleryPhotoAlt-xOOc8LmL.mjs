//#region node_modules/.nitro/vite/services/ssr/assets/galleryPhotoAlt-xOOc8LmL.js
var ANIMAL_TYPE_LABELS = {
	chien: "Chien",
	chat: "Chat",
	cheval: "Cheval",
	nac: "NAC",
	autre: "Animal"
};
var clean = (v) => typeof v === "string" ? v.trim() : "";
function galleryPhotoAlt(photo, firstName) {
	const caption = clean(photo?.caption);
	if (caption) return caption;
	const parts = [];
	const type = clean(photo?.animal_type);
	if (type) parts.push(ANIMAL_TYPE_LABELS[type.toLowerCase()] || type);
	const breed = clean(photo?.animal_breed);
	if (breed) parts.push(breed);
	const city = clean(photo?.city);
	if (city) parts.push(`à ${city}`);
	if (parts.length > 0) return parts.join(", ");
	const name = clean(firstName);
	return name ? `Photo de la galerie de ${name}` : "Photo de la galerie du gardien";
}
//#endregion
export { galleryPhotoAlt as t };
