import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/go-Dwy07K-r.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SUPABASE_URL = "https://erhccyqevdyevpyctsjj.supabase.co";
var FALLBACK = "https://guardiens.fr";
function decodeBase64Url(b64) {
	try {
		const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
		const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
		return atob(padded);
	} catch {
		return null;
	}
}
function safeTarget(raw) {
	if (!raw) return FALLBACK;
	try {
		const u = new URL(raw);
		const allowed = /* @__PURE__ */ new Set([
			"guardiens.fr",
			"www.guardiens.fr",
			"guardiens.lovable.app"
		]);
		if (u.protocol !== "https:" && u.protocol !== "http:") return FALLBACK;
		if (!allowed.has(u.hostname)) return FALLBACK;
		return u.toString();
	} catch {
		return FALLBACK;
	}
}
function EmailClickRedirect() {
	const [searchParams] = useSearchParams();
	(0, import_react.useEffect)(() => {
		const mid = searchParams.get("mid") ?? "";
		const u = searchParams.get("u");
		const target = safeTarget(u ? decodeBase64Url(u) : null);
		if (mid && u) fetch(`${SUPABASE_URL}/functions/v1/track-email-click?mid=${encodeURIComponent(mid)}&u=${encodeURIComponent(u)}`, {
			mode: "no-cors",
			keepalive: true
		}).catch(() => {});
		window.location.replace(target);
	}, [searchParams]);
	return null;
}
var SplitComponent = EmailClickRedirect;
//#endregion
export { SplitComponent as component };
