import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { n as initialIsMobile } from "./sink-OAbZut0p.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-mobile-BHjt32rF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var MOBILE_BREAKPOINT = 768;
function useIsMobile() {
	const [isMobile, setIsMobile] = import_react.useState(() => initialIsMobile(MOBILE_BREAKPOINT));
	import_react.useEffect(() => {
		const mql = window.matchMedia(`(max-width: 767px)`);
		const onChange = () => {
			setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		};
		mql.addEventListener("change", onChange);
		setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return !!isMobile;
}
//#endregion
export { useIsMobile as t };
