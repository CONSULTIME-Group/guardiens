import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { a as compressImageFile } from "./compressImage-BmVg-5mv.mjs";
import { t as analyzeHomePhoto } from "./homePhotos-DmFW2MX8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/uploadOwnerPhoto-DaTg5DAI.js
/**
* Mesure les dimensions (largeur/hauteur en pixels) d'un fichier image dans le navigateur.
* Utilisé à l'upload pour stocker la qualité réelle de la photo (filtrage SEO indexation).
*
* Renvoie `{ width: 0, height: 0 }` en cas d'échec, le caller décide de la tolérance.
*/
async function getImageDimensions(file) {
	return new Promise((resolve) => {
		try {
			const url = URL.createObjectURL(file);
			const img = new Image();
			img.onload = () => {
				const w = img.naturalWidth || img.width || 0;
				const h = img.naturalHeight || img.height || 0;
				URL.revokeObjectURL(url);
				resolve({
					width: w,
					height: h
				});
			};
			img.onerror = () => {
				URL.revokeObjectURL(url);
				resolve({
					width: 0,
					height: 0
				});
			};
			img.src = url;
		} catch {
			resolve({
				width: 0,
				height: 0
			});
		}
	});
}
async function uploadOwnerPhoto(params) {
	const { userId, file, category, caption = "", position = 0 } = params;
	const compressed = await compressImageFile(file, 5, 1200);
	const dims = await getImageDimensions(compressed);
	const ext = (compressed.name.split(".").pop() || "jpg").toLowerCase();
	const path = `${userId}/owner-gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
	const { error: uploadErr } = await supabase.storage.from("property-photos").upload(path, compressed);
	if (uploadErr) throw uploadErr;
	const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
	const url = urlData.publicUrl;
	const { error: insertErr } = await supabase.from("owner_gallery").insert({
		user_id: userId,
		photo_url: url,
		caption,
		category,
		season: null,
		position,
		width: dims.width || null,
		height: dims.height || null
	});
	if (insertErr) throw insertErr;
	await appendPropertyPhoto(userId, url);
	analyzeHomePhoto(userId, url);
	return { url };
}
/** Ajoute l'URL au logement du propriétaire, en créant la ligne si besoin. */
async function appendPropertyPhoto(userId, url) {
	const { data: prop, error } = await supabase.from("properties").select("id, photos, cover_photo_url").eq("user_id", userId).limit(1).maybeSingle();
	if (error) throw error;
	if (!prop) {
		const { error: insErr } = await supabase.from("properties").insert({
			user_id: userId,
			photos: [url],
			cover_photo_url: url
		});
		if (insErr) throw insErr;
		return;
	}
	const current = Array.isArray(prop.photos) ? prop.photos : [];
	if (current.includes(url)) return;
	const { error: updErr } = await supabase.from("properties").update({
		photos: [...current, url],
		cover_photo_url: prop.cover_photo_url || url
	}).eq("id", prop.id);
	if (updErr) throw updErr;
}
//#endregion
export { getImageDimensions as n, uploadOwnerPhoto as r, appendPropertyPhoto as t };
