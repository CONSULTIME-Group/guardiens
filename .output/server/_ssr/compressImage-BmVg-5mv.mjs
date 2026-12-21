import { i as __toESM, r as __exportAll } from "../_runtime.mjs";
import { i as __exportAll$1 } from "./heroBank-Cw4tEII8.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compressImage-BmVg-5mv.js
var compressImage_BmVg_5mv_exports = /* @__PURE__ */ __exportAll({
	a: () => compressImageFile,
	c: () => photoFailureMessage,
	i: () => compressGalleryFile,
	l: () => uploadFailureMetadata,
	n: () => compressArticleCoverFile,
	o: () => compressImage_exports,
	r: () => compressAvatarFile,
	s: () => compressMessagePhotoFile,
	t: () => UNREADABLE_PHOTO_MESSAGE
});
/** Message nettoyé : lettres, chiffres et ponctuation simple, 120 signes, sans nom de fichier. */
function uploadFailureReason(error) {
	if (error instanceof Error && error.name === "FileUnreadableError") return "file_unreadable";
	return (error && typeof error === "object" && "message" in error ? String(error.message ?? "") : String(error ?? "")).replace(/[^\p{L}\p{N} .,:_-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 120) || "unknown";
}
/** Données d'un événement d'échec : extension, taille, étape et motif. */
function uploadFailureMetadata(file, stage, error) {
	return {
		ext: file.name.split(".").pop()?.toLowerCase() || "unknown",
		size_kb: Math.round(file.size / 1024),
		stage,
		reason: uploadFailureReason(error)
	};
}
/** Lot PHOTO5 : message membre, le texte dédié pour une photo illisible, sinon le texte habituel. */
function photoFailureMessage(error, fallback) {
	return error instanceof Error && error.name === "FileUnreadableError" ? error.message : fallback;
}
var compressImage_exports = /* @__PURE__ */ __exportAll$1({
	ARTICLE_COVER_FALLBACK_DIMENSION: () => ARTICLE_COVER_FALLBACK_DIMENSION,
	ARTICLE_COVER_MAX_DIMENSION: () => ARTICLE_COVER_MAX_DIMENSION,
	AVATAR_MAX_DIMENSION: () => AVATAR_MAX_DIMENSION,
	FileUnreadableError: () => FileUnreadableError,
	GALLERY_FALLBACK_DIMENSION: () => GALLERY_FALLBACK_DIMENSION,
	GALLERY_MAX_DIMENSION: () => GALLERY_MAX_DIMENSION,
	ImageDecodeError: () => ImageDecodeError,
	MESSAGE_PHOTO_FALLBACK_DIMENSION: () => 768,
	MESSAGE_PHOTO_MAX_DIMENSION: () => MESSAGE_PHOTO_MAX_DIMENSION,
	UNREADABLE_PHOTO_MESSAGE: () => UNREADABLE_PHOTO_MESSAGE,
	assertReadable: () => assertReadable,
	compressArticleCoverFile: () => compressArticleCoverFile,
	compressAvatarFile: () => compressAvatarFile,
	compressGalleryFile: () => compressGalleryFile,
	compressImageFile: () => compressImageFile,
	compressMessagePhotoFile: () => compressMessagePhotoFile,
	sniffHeif: () => sniffHeif
});
/**
* Compress an image using native Canvas API.
* - Max width: 1200px (preserves ratio)
* - Quality: 0.8
* - Format: webp if supported, else jpeg
* - Target: < 300kb
* Non-image files (PDF, etc.) are returned as-is.
*/
function supportsWebp() {
	try {
		const canvas = document.createElement("canvas");
		canvas.width = 1;
		canvas.height = 1;
		return canvas.toDataURL("image/webp").startsWith("data:image/webp");
	} catch {
		return false;
	}
}
/**
* Lecture des premiers octets : certains Android (Samsung en « photos haute
* efficacité ») livrent un HEIF étiqueté image/jpeg et nommé .jpg. Chrome
* Android ne le décode pas : l'image échouait avec un « [object Event] »
* sans explication (lot PHOTO4, 07/12/2026, 11 échecs de selfie d'affilée).
*/
async function sniffHeif(file) {
	try {
		const part = file.slice(0, 16);
		const buffer = typeof part.arrayBuffer === "function" ? await part.arrayBuffer() : await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = () => reject(reader.error);
			reader.readAsArrayBuffer(part);
		});
		const head = new Uint8Array(buffer);
		const text = String.fromCharCode(...head.slice(4, 12));
		return /^ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1|avif)/.test(text);
	} catch {
		return false;
	}
}
/** Erreur de décodage lisible, au lieu de l'objet Event brut. */
var ImageDecodeError = class extends Error {
	constructor(message = "Cette image n'a pas pu être lue par votre navigateur.") {
		super(message);
		this.name = "ImageDecodeError";
	}
};
/**
* Lot PHOTO5 (08/12/2026) : photo que le téléphone refuse de lire (photo
* restée dans un cloud, accès retiré entre le choix et la lecture).
* FileReader échouait en une dizaine de millisecondes avec « object
* ProgressEvent » (39 échecs de galerie du 08/11 au 08/12, dont 26 d'un coup
* pour une gardienne) ; createImageBitmap et heic2any relisent les mêmes
* octets et échouent de même. Une lecture d'essai des premiers octets le
* repère tout de suite, sans second essai inutile, avec un message qui dit
* quoi faire.
*/
var UNREADABLE_PHOTO_MESSAGE = "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie.";
var FileUnreadableError = class extends Error {
	constructor() {
		super(UNREADABLE_PHOTO_MESSAGE);
		this.name = "FileUnreadableError";
	}
};
/** Lecture d'essai des 16 premiers octets : si elle échoue, aucun décodeur ne lira la suite. */
async function assertReadable(file) {
	if (file.size === 0) throw new FileUnreadableError();
	try {
		const part = file.slice(0, 16);
		if (typeof part.arrayBuffer === "function") {
			await part.arrayBuffer();
			return;
		}
		await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve();
			reader.onerror = () => reject(reader.error);
			reader.readAsArrayBuffer(part);
		});
	} catch {
		throw new FileUnreadableError();
	}
}
function loadImageFromDataUrl(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = () => reject(new ImageDecodeError());
			img.src = reader.result;
		};
		reader.onerror = () => reject(new ImageDecodeError("Le fichier n'a pas pu être lu sur cet appareil."));
		reader.readAsDataURL(file);
	});
}
/**
* Décodage en trois essais : balise img, puis createImageBitmap, puis
* conversion HEIF si les premiers octets l'annoncent malgré le type affiché.
*/
async function loadImage(file) {
	try {
		return await loadImageFromDataUrl(file);
	} catch (firstError) {
		if (typeof createImageBitmap === "function") try {
			return await createImageBitmap(file);
		} catch {}
		if (await sniffHeif(file)) {
			const { default: heic2any } = await import("../_libs/heic2any.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			const converted = await heic2any({
				blob: file,
				toType: "image/jpeg",
				quality: .9
			});
			const blob = Array.isArray(converted) ? converted[0] : converted;
			return await loadImageFromDataUrl(new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }));
		}
		throw firstError;
	}
}
function canvasToBlob(canvas, mimeType, quality) {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => blob ? resolve(blob) : reject(/* @__PURE__ */ new Error("Canvas toBlob failed")), mimeType, quality);
	});
}
async function convertHeicIfNeeded(file) {
	const nameLower = file.name.toLowerCase();
	if (!(/heic|heif/i.test(file.type) || nameLower.endsWith(".heic") || nameLower.endsWith(".heif"))) return file;
	try {
		const { default: heic2any } = await import("../_libs/heic2any.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
		const converted = await heic2any({
			blob: file,
			toType: "image/jpeg",
			quality: .9
		});
		const blob = Array.isArray(converted) ? converted[0] : converted;
		const newName = file.name.replace(/\.(heic|heif)$/i, ".jpg") || "photo.jpg";
		return new File([blob], newName, { type: "image/jpeg" });
	} catch {
		return new File([file], file.name.replace(/\.(heic|heif)$/i, ".jpg"), { type: "image/jpeg" });
	}
}
async function compressImageFile(file, _maxSizeMB = 5, maxWidthOrHeight = 1200, startQuality = .8) {
	await assertReadable(file);
	file = await convertHeicIfNeeded(file);
	if (!file.type.startsWith("image/")) return file;
	const img = await loadImage(file);
	let width = img.width;
	let height = img.height;
	if (width > maxWidthOrHeight || height > maxWidthOrHeight) if (width >= height) {
		height = Math.round(height * maxWidthOrHeight / width);
		width = maxWidthOrHeight;
	} else {
		width = Math.round(width * maxWidthOrHeight / height);
		height = maxWidthOrHeight;
	}
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	canvas.getContext("2d").drawImage(img, 0, 0, width, height);
	const useWebp = supportsWebp();
	const mimeType = useWebp ? "image/webp" : "image/jpeg";
	const ext = useWebp ? "webp" : "jpg";
	let quality = startQuality;
	let blob = await canvasToBlob(canvas, mimeType, quality);
	const TARGET = 307200;
	while (blob.size > TARGET && quality > .3) {
		quality -= .1;
		blob = await canvasToBlob(canvas, mimeType, quality);
	}
	const newName = file.name.replace(/\.\w+$/, `.${ext}`);
	return new File([blob], newName, { type: mimeType });
}
/**
* Plafond d'ingestion des avatars. Le plus grand consommateur est la
* lightbox de la fiche publique (~1000 px affichés) ; toutes les vignettes
* rendues font 96 px ou moins. 1024 px côté long en WebP q0,8 produit
* environ 60 à 150 ko, contre plusieurs Mo pour une photo brute de
* téléphone (cas mesuré en production : 8,8 Mo pour un rendu de 34 px).
*/
var AVATAR_MAX_DIMENSION = 1024;
/**
* Compression avatar avec repli dégradé : un second essai à 512 px / qualité
* 0,6 absorbe les échecs canvas (mémoire, toBlob null) sans jamais stocker le
* fichier brut. Les échecs de décodage (fichier corrompu, mime mensonger)
* échouent vite et bloquent à juste titre : un fichier indécodable ici est
* inaffichable par ce navigateur de toute façon. L'échec final est tracé pour
* quantifier le taux réel (aucune télémétrie avant le 14/08/2026).
*/
async function compressAvatarFile(file) {
	try {
		return await compressImageFile(file, 5, AVATAR_MAX_DIMENSION);
	} catch (firstError) {
		if (firstError instanceof FileUnreadableError) {
			trackEvent("avatar_compression_failed", { metadata: uploadFailureMetadata(file, "read", firstError) });
			throw firstError;
		}
		try {
			return await compressImageFile(file, 1, 512, .6);
		} catch (secondError) {
			trackEvent("avatar_compression_failed", { metadata: uploadFailureMetadata(file, "compress", secondError) });
			throw firstError;
		}
	}
}
/**
* Plafond d'ingestion des galeries (sitter-gallery, animaux). Le plus grand
* consommateur est la lightbox de la fiche publique (~85vh, soit ~920 px de
* haut sur un écran 1080p) ; 1600 px côté long couvre les grands écrans 1:1
* sans stocker des originaux de 2736 px et plus (cas mesuré : 19,2 Mo de
* galerie pour des vignettes de 193 px).
*/
var GALLERY_MAX_DIMENSION = 1600;
/**
* Repli dégradé galerie : 1024 px reste au-dessus du cadre lightbox mesuré
* (~920 px à 85vh sur 1080p), le repli sert donc encore le plus grand
* consommateur sans upscale, tout en divisant la mémoire canvas par ~2,4
* (rapport de surfaces (1024/1600)²). Qualité 0,6 : même delta que le repli
* avatar (0,8 vers 0,6). 512 px aurait été sous le cadre lightbox.
*/
var GALLERY_FALLBACK_DIMENSION = 1024;
async function compressGalleryFile(file) {
	try {
		return await compressImageFile(file, 5, GALLERY_MAX_DIMENSION);
	} catch (firstError) {
		if (firstError instanceof FileUnreadableError) throw firstError;
		try {
			return await compressImageFile(file, 2, GALLERY_FALLBACK_DIMENSION, .6);
		} catch {
			throw firstError;
		}
	}
}
/**
* Photos de messagerie : plafond 1200 px, aligné sur la lightbox
* conversation servie en 1200x1200 contain. Repli dégradé 768 px / 0,6 :
* même ratio de surface que le repli galerie (~0,41x), couvre la vignette
* conversation (480 px) sans upscale.
*/
var MESSAGE_PHOTO_MAX_DIMENSION = 1200;
async function compressMessagePhotoFile(file) {
	try {
		return await compressImageFile(file, 5, MESSAGE_PHOTO_MAX_DIMENSION);
	} catch (firstError) {
		if (firstError instanceof FileUnreadableError) throw firstError;
		try {
			return await compressImageFile(file, 1, 768, .6);
		} catch {
			throw firstError;
		}
	}
}
/**
* Couvertures d'articles : plafond 1200 px, aligné sur l'ingestion du
* bucket property-photos et sur le standard og:image (1200 x 630), la
* couverture partant dans les métadonnées de partage. Le plus grand rendu
* en page est le hero d'ArticleDetail, servi à 800 px de large dans une
* colonne max-w-3xl. Repli dégradé 1024 px / 0,6 : il couvre ce rendu de
* 800 px sans upscale, là où 768 px passerait sous la demande.
*/
var ARTICLE_COVER_MAX_DIMENSION = 1200;
var ARTICLE_COVER_FALLBACK_DIMENSION = 1024;
async function compressArticleCoverFile(file) {
	try {
		return await compressImageFile(file, 5, ARTICLE_COVER_MAX_DIMENSION);
	} catch (firstError) {
		if (firstError instanceof FileUnreadableError) throw firstError;
		try {
			return await compressImageFile(file, 2, ARTICLE_COVER_FALLBACK_DIMENSION, .6);
		} catch {
			throw firstError;
		}
	}
}
//#endregion
export { compressImageFile as a, photoFailureMessage as c, compressGalleryFile as i, uploadFailureMetadata as l, compressArticleCoverFile as n, compressImage_BmVg_5mv_exports as o, compressAvatarFile as r, compressMessagePhotoFile as s, UNREADABLE_PHOTO_MESSAGE as t };
