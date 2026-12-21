//#region node_modules/.nitro/vite/services/ssr/assets/functionErrorBody-Ils-zmmI.js
async function readFunctionErrorBody(error) {
	const ctx = error?.context;
	if (!ctx || typeof ctx !== "object") return {};
	const out = {};
	const status = ctx.status;
	if (typeof status === "number") out.status = status;
	try {
		const res = ctx;
		const source = typeof res.clone === "function" ? res.clone() : res;
		if (typeof source.json !== "function") return out;
		const body = await source.json();
		if (body && typeof body === "object") {
			if (typeof body.code === "string") out.code = body.code;
			if (typeof body.error === "string") out.error = body.error;
		}
	} catch {}
	return out;
}
//#endregion
export { readFunctionErrorBody as t };
