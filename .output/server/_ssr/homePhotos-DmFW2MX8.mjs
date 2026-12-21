import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/homePhotos-DmFW2MX8.js
/**
* Lot PHOTO1 (08/11/2026) : ce que montre une photo du logement, et ce qu'on
* en dit au propriétaire. Logique pure, partagée par la fonction
* analyze-photo-quality (écriture du relevé) et le site (src/lib/homePhotos.ts).
*
* Doctrine : les photos restent facultatives au-delà de la règle de
* publication (une photo). Le rappel propose, il ne retient personne.
*/
var HOME_PHOTO_SUBJECTS = [
	"exterieur",
	"interieur",
	"jardin",
	"animal",
	"alentours",
	"autre"
];
/** Réponse du modèle ramenée à une ligne d'owner_gallery_insights, ou null. */
function toHomePhotoInsight(userId, r) {
	if (typeof r.url !== "string" || r.url.trim() === "") return null;
	if (typeof r.shows_home !== "boolean") return null;
	const subject = HOME_PHOTO_SUBJECTS.includes(String(r.subject)) ? r.subject : "autre";
	const issues = Array.isArray(r.issues) ? r.issues.filter((i) => typeof i === "string").slice(0, 10) : [];
	const score = typeof r.score === "number" && Number.isFinite(r.score) ? Math.max(0, Math.min(100, Math.round(r.score))) : null;
	return {
		photo_url: r.url,
		user_id: userId,
		subject,
		shows_home: r.shows_home,
		issues,
		score
	};
}
/**
* Ce qui manque aux photos d'une annonce.
* - aucune photo : no_photo ;
* - moins de trois : few ;
* - trois ou plus, au moins une analysée, aucune analysée ne montre le
*   logement : no_home ;
* - sinon (photos non analysées comprises) : none.
*/
function homePhotoGap(photoUrls, insights) {
	const urls = photoUrls.filter((u) => typeof u === "string" && u.trim() !== "");
	if (urls.length === 0) return "no_photo";
	if (urls.length < 3) return "few";
	const byUrl = new Map(insights.map((i) => [i.photo_url, i.shows_home]));
	const analyzed = urls.filter((u) => byUrl.has(u));
	if (analyzed.length === 0) return "none";
	return analyzed.some((u) => byUrl.get(u) === true) ? "none" : "no_home";
}
/**
* Conseil affiché sous une photo qui vient d'être ajoutée, le plus utile
* d'abord. Formulation affirmative, vouvoiement.
*/
function homePhotoTip(i) {
	const has = (k) => i.issues.includes(k);
	if (has("sombre")) return "Photo un peu sombre : prise en journée, rideaux ouverts, la pièce paraîtra plus accueillante.";
	if (has("flou")) return "Photo un peu floue : tenez le téléphone à deux mains, ou posez-le sur un meuble.";
	if (has("désordre")) return "Un premier plan dégagé met la pièce en valeur : quelques objets rangés suffisent.";
	if (has("surexposée")) return "Beaucoup de lumière en face : photographiez dos à la fenêtre.";
	if (has("cadrage_serré")) return "Reculez un peu pour montrer toute la pièce.";
	if (!i.shows_home) return "Belle photo. Ajoutez aussi une photo de la maison : l'extérieur, la pièce de vie ou la chambre.";
	return null;
}
/**
* Lot PHOTO1 (08/11/2026) : photos du logement, côté site.
* Règles pures dans supabase/functions/_shared/home-photo-insight.ts.
*/
/** Délai au-delà duquel l'analyse est abandonnée côté site (le relevé peut arriver plus tard). */
var HOME_PHOTO_ANALYSIS_TIMEOUT_MS = 2e4;
/**
* Analyse une photo qui vient de rejoindre la galerie et enregistre ce qu'elle
* montre. Toute erreur, quota atteint compris, renvoie null : l'ajout de la
* photo reste acquis.
*/
async function analyzeHomePhoto(userId, url, timeoutMs = HOME_PHOTO_ANALYSIS_TIMEOUT_MS) {
	try {
		const call = supabase.functions.invoke("analyze-photo-quality", { body: {
			imageUrl: url,
			persist: true
		} });
		const timeout = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
		const res = await Promise.race([call, timeout]);
		if (!res || res.error || !res.data) return null;
		const insight = toHomePhotoInsight(userId, {
			...res.data,
			url
		});
		if (!insight) return null;
		return {
			insight,
			tip: homePhotoTip(insight)
		};
	} catch {
		return null;
	}
}
/** Attente maximale de la lecture des relevés avant publication. */
var HOME_PHOTO_READ_TIMEOUT_MS = 3e3;
/** Relevés des photos d'une annonce, en une lecture. Erreur ou attente : liste vide. */
async function fetchHomePhotoInsights(userId, urls, timeoutMs = HOME_PHOTO_READ_TIMEOUT_MS) {
	const list = urls.filter((u) => typeof u === "string" && u.trim() !== "");
	if (list.length === 0) return [];
	try {
		const read = supabase.from("owner_gallery_insights").select("photo_url, shows_home").eq("user_id", userId).in("photo_url", list.slice(0, 50));
		const timeout = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
		const res = await Promise.race([read, timeout]);
		if (!res) return [];
		const { data, error } = res;
		if (error || !Array.isArray(data)) return [];
		return data;
	} catch {
		return [];
	}
}
/** Ce qui manque aux photos d'une annonce, lecture comprise. */
async function loadHomePhotoGap(userId, urls) {
	const list = urls.filter((u) => typeof u === "string" && u.trim() !== "");
	if (homePhotoGap(list, []) !== "none") return homePhotoGap(list, []);
	return homePhotoGap(list, await fetchHomePhotoInsights(userId, list));
}
//#endregion
export { loadHomePhotoGap as i, fetchHomePhotoInsights as n, homePhotoGap as r, analyzeHomePhoto as t };
