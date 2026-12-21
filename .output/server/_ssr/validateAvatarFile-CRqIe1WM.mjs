//#region node_modules/.nitro/vite/services/ssr/assets/validateAvatarFile-CRqIe1WM.js
/**
* Validation client d'un fichier avatar avant upload vers le bucket `avatars`.
* Aligné avec les MIME acceptés côté bucket (jpeg/png/webp/heic). La limite porte
* sur la photo brute avant compression (lot PHOTO4, 08/12/2026) : une photo de
* téléphone dépasse souvent 5 Mo, alors que l'envoi réel fait 60 à 300 ko
* après compressAvatarFile. 5 Mo refusait des photos ordinaires sans trace.
* HEIC est toléré ici car `compressImageFile` sait le convertir en JPG.
*/
var ACCEPTED_MIMES = [
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/heic",
	"image/heif"
];
var MAX_BYTES = 26214400;
function validateAvatarFile(file) {
	if (!file) return {
		ok: false,
		reason: "Aucun fichier sélectionné."
	};
	const nameLower = file.name.toLowerCase();
	const isHeicByName = nameLower.endsWith(".heic") || nameLower.endsWith(".heif");
	if (!(ACCEPTED_MIMES.includes(file.type.toLowerCase()) || file.type === "" && (isHeicByName || /\.(jpe?g|png|webp)$/.test(nameLower)))) return {
		ok: false,
		reason: "Format non supporté. Utilisez une photo JPG, PNG, WebP ou HEIC."
	};
	if (file.size > MAX_BYTES) return {
		ok: false,
		reason: `Fichier trop volumineux (${(file.size / 1048576).toFixed(1)} Mo). Limite : 25 Mo.`
	};
	return { ok: true };
}
//#endregion
export { validateAvatarFile as t };
