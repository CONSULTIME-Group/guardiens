//#region node_modules/.nitro/vite/services/ssr/assets/imageOptim-C27gM3Ui.js
/**
* Optimise une URL d'image Supabase Storage via Image Transformations.
* Si l'URL n'est pas une URL Supabase Storage, elle est retournée telle quelle.
*/
function getOptimizedImageUrl(originalUrl, width = 800, quality = 75) {
	if (!originalUrl) return "";
	if (!originalUrl.includes("/storage/v1/object/public/")) return originalUrl;
	const transformedUrl = originalUrl.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/");
	return `${transformedUrl}${transformedUrl.includes("?") ? "&" : "?"}width=${width}&quality=${quality}`;
}
//#endregion
export { getOptimizedImageUrl as t };
