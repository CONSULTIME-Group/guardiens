import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as DEFAULT_HERO_WEIGHTS } from "./heroBank-Cw4tEII8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useHeroWeights-Vv-Xc-OK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Hook React qui expose les poids cibles de répartition des hero, lus depuis
* la fonction `get_hero_weights` (lot SEC2 : la table `hero_weights` est
* réservée à l'équipe admin, les visiteurs ne lisent que les quatre poids).
*
* - Lecture initiale pour tous. La souscription temps réel est réservée à
*   l'écran admin (`{ live: true }`) : lot RT1 (13/12/2026), chaque visite
*   d'une fiche gardien publique ouvrait une connexion temps réel inutile
*   (la table est illisible pour les visiteurs depuis SEC2).
* - Fallback sur les valeurs par défaut (40/20/20/20) si la requête échoue,
*   pour garantir qu'un profil affiche toujours un hero même hors-ligne.
*
* Le hook retourne un objet stable (référence préservée tant que les valeurs
* ne changent pas) → safe à passer en deps de useMemo / useEffect.
*/
function rowToWeights(row) {
	return {
		animals: row.weight_animals,
		home: row.weight_home,
		mutual_aid: row.weight_mutual_aid,
		village: row.weight_village
	};
}
var cached = DEFAULT_HERO_WEIGHTS;
var listeners = [];
var initialFetchPromise = null;
function notify(w) {
	cached = w;
	listeners.forEach((l) => l(w));
}
function ensureInitialFetch() {
	if (initialFetchPromise) return initialFetchPromise;
	initialFetchPromise = (async () => {
		const { data, error } = await supabase.rpc("get_hero_weights");
		const row = Array.isArray(data) ? data[0] : null;
		if (!error && row) notify(rowToWeights(row));
	})();
	return initialFetchPromise;
}
var channelStarted = false;
function ensureRealtimeChannel() {
	if (channelStarted) return;
	channelStarted = true;
	try {
		supabase.channel("hero_weights_changes").on("postgres_changes", {
			event: "UPDATE",
			schema: "public",
			table: "hero_weights"
		}, (payload) => {
			const newRow = payload.new;
			if (newRow) notify(rowToWeights(newRow));
		}).subscribe();
	} catch (error) {
		console.warn("[useHeroWeights] temps réel indisponible", error);
	}
}
function useHeroWeights(options = {}) {
	const live = options.live === true;
	const [weights, setWeights] = (0, import_react.useState)(cached);
	(0, import_react.useEffect)(() => {
		ensureInitialFetch();
		if (live) ensureRealtimeChannel();
		const listener = (w) => setWeights(w);
		listeners.push(listener);
		if (cached !== weights) setWeights(cached);
		return () => {
			listeners = listeners.filter((l) => l !== listener);
		};
	}, []);
	return weights;
}
//#endregion
export { useHeroWeights as t };
