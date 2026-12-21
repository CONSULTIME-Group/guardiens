import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sink-OAbZut0p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Rendu serveur (lot SSR-B, pilote du 20/12/2026).
*
* Le serveur rend chaque page publique en plusieurs passes (voir src/server.ts) :
* une passe releve les lectures de donnees que la page demande (useQuery) et les balises
* que PageMeta veut ecrire, le serveur execute ces lectures, puis rend a nouveau avec les
* donnees en cache. Ce fichier est le point de contact entre les composants et ce mecanisme.
* Il ne depend d'aucun module serveur : cote navigateur, tout renvoie undefined.
*/
function getSsrStore() {
	if (typeof window !== "undefined") return void 0;
	return globalThis.__guardiensSsr?.getStore?.();
}
function reportSsrPageMeta(meta) {
	const store = getSsrStore();
	if (store) store.meta = meta;
}
function reportSsrRedirect(to) {
	const store = getSsrStore();
	if (store && store.redirect === void 0) store.redirect = to;
}
function reportSsrHeadTags(tags) {
	const store = getSsrStore();
	if (!store || tags.length === 0) return;
	store.extras = [...store.extras ?? [], ...tags];
}
var strip = (p) => p.length > 1 ? p.replace(/\/+$/, "") : p;
/** Balises a ecrire dans le head pour ce chemin : passe precedente (serveur) ou charge utile (navigateur). */
function readHead(pathname) {
	if (typeof window === "undefined") return getSsrStore()?.head;
	const payload = window.__GUARDIENS_SSR__;
	if (!payload?.head || !payload.path || !pathname) return void 0;
	return strip(payload.path) === strip(pathname) ? payload.head : void 0;
}
/** Cache de lectures rendu par le serveur, repris une fois par le navigateur. */
function readClientDehydratedState() {
	if (typeof window === "undefined") return void 0;
	return window.__GUARDIENS_SSR__?.rq;
}
var hydrationDone = false;
/** Appele une fois par la racine, apres le premier rendu du navigateur. */
function markHydrationDone() {
	hydrationDone = true;
	if (typeof document !== "undefined") document.documentElement.removeAttribute("data-member-boot");
}
var noopSubscribe = () => () => {};
/**
* Faux sur le serveur et pendant l'hydratation, vrai ensuite (et tout de suite lors d'une
* navigation dans le site). Sert aux composants dont le rendu depend d'un etat que le serveur
* ne connait pas (session rangee dans le navigateur) : ils rendent d'abord comme le serveur.
*/
function useHydrated() {
	return (0, import_react.useSyncExternalStore)(noopSubscribe, () => true, () => false);
}
/**
* Valeur de depart de « ecran de telephone » pour un etat React.
* Serveur : la valeur devinee. Navigateur pendant l'hydratation : la meme valeur.
* Navigateur ensuite : la vraie largeur, sans attendre un effet.
*/
function initialIsMobile(breakpoint = 768) {
	if (typeof window === "undefined") return getSsrStore()?.mobile === true;
	if (!hydrationDone) return window.__GUARDIENS_SSR__?.mobile === true;
	return window.innerWidth < breakpoint;
}
//#endregion
export { readHead as a, reportSsrRedirect as c, readClientDehydratedState as i, useHydrated as l, initialIsMobile as n, reportSsrHeadTags as o, markHydrationDone as r, reportSsrPageMeta as s, getSsrStore as t };
