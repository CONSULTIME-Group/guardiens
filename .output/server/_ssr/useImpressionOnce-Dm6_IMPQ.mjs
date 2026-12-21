import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useImpressionOnce-Dm6_IMPQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Hook d'impression unique : déclenche `onSeen` la première fois que l'élément
* référencé entre dans le viewport (≥ 50 % visible pendant ≥ 200 ms par défaut).
*
* Déduplication par `dedupeKey` au niveau de la session (sessionStorage) :
* une même carte/badge ne génère qu'UNE impression par session+clé, même
* si l'utilisateur scrolle, change d'onglet, ou re-monte le composant.
*
* Pourquoi : éviter d'exploser le tracking (50 cartes scrollées = 1 event
* par carte, pas 50 events spammés au mount).
*/
function useImpressionOnce(ref, dedupeKey, onSeen, options = {}) {
	const [seen, setSeen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!ref.current || !dedupeKey || seen) return;
		const storageKey = `impr:${dedupeKey}`;
		try {
			if (sessionStorage.getItem(storageKey)) {
				setSeen(true);
				return;
			}
		} catch {}
		const el = ref.current;
		if (typeof IntersectionObserver === "undefined") {
			onSeen();
			try {
				sessionStorage.setItem(storageKey, "1");
			} catch {}
			setSeen(true);
			return;
		}
		let timeoutId = null;
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) timeoutId = window.setTimeout(() => {
				onSeen();
				try {
					sessionStorage.setItem(storageKey, "1");
				} catch {}
				setSeen(true);
				observer.disconnect();
			}, 200);
			else if (timeoutId !== null) {
				clearTimeout(timeoutId);
				timeoutId = null;
			}
		}, {
			threshold: options.threshold ?? .5,
			rootMargin: options.rootMargin
		});
		observer.observe(el);
		return () => {
			if (timeoutId !== null) clearTimeout(timeoutId);
			observer.disconnect();
		};
	}, [
		ref,
		dedupeKey,
		seen,
		onSeen,
		options.threshold,
		options.rootMargin
	]);
	return seen;
}
//#endregion
export { useImpressionOnce as t };
