//#region node_modules/.nitro/vite/services/ssr/assets/ogImage-CQ_9zFpp.js
var OG_BASE = `https://erhccyqevdyevpyctsjj.supabase.co/functions/v1/og-page`;
function buildOgImageUrl(opts) {
	const params = new URLSearchParams();
	params.set("title", opts.title.slice(0, 120));
	if (opts.subtitle) params.set("subtitle", opts.subtitle.slice(0, 180));
	params.set("kind", opts.kind || "generic");
	return `${OG_BASE}?${params.toString()}`;
}
//#endregion
export { buildOgImageUrl as t };
