import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClientContext } from "../_libs/tanstack__react-query2.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useFeatureFlag-DL25ql65.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Lecture d'un feature flag stocké en base (`public.feature_flags`).
*
* Cache module-level partagé entre tous les composants pour éviter
* la requête N fois par session. TTL 60 s pour propager rapidement
* un changement fait dans /admin/settings sans redéploiement.
*
* Renvoie aussi `appliesSince` (date de bascule optionnelle) qui permet
* aux consommateurs de scoper l'effet du flag à une population précise
* (par exemple, uniquement les comptes créés après cette date).
*/
var TTL_MS = 6e4;
var cache = /* @__PURE__ */ new Map();
var OFF = {
	enabled: false,
	appliesSince: null
};
/**
* Lot ONB1 : les drapeaux demandés au même instant (même rendu, plusieurs
* composants) partent en une seule lecture `.in("key", …)`. Budget P1b :
* la coquille lit arrival_v2 et la porte d'affinité mandatory_affinity_onboarding.
*/
var pendingKeys = /* @__PURE__ */ new Set();
var pendingBatch = null;
function fetchFlag(key) {
	pendingKeys.add(key);
	if (!pendingBatch) pendingBatch = Promise.resolve().then(async () => {
		const keys = [...pendingKeys];
		pendingKeys = /* @__PURE__ */ new Set();
		pendingBatch = null;
		const { data } = await supabase.from("feature_flags").select("key, enabled, applies_since").in("key", keys);
		const out = /* @__PURE__ */ new Map();
		for (const row of data ?? []) if (row?.key) out.set(row.key, {
			enabled: !!row.enabled,
			appliesSince: row.applies_since ?? null
		});
		return out;
	});
	return pendingBatch.then((m) => m.get(key) ?? OFF);
}
async function getFlag(key) {
	const now = Date.now();
	const entry = cache.get(key);
	if (entry && now - entry.fetchedAt < TTL_MS) return entry.value;
	if (entry?.inflight) return entry.inflight;
	const p = fetchFlag(key).then((v) => {
		cache.set(key, {
			value: v,
			fetchedAt: Date.now()
		});
		return v;
	}).catch(() => {
		const fallback = cache.get(key)?.value ?? {
			enabled: false,
			appliesSince: null
		};
		cache.set(key, {
			value: fallback,
			fetchedAt: Date.now()
		});
		return fallback;
	});
	cache.set(key, {
		value: entry?.value ?? {
			enabled: false,
			appliesSince: null
		},
		fetchedAt: entry?.fetchedAt ?? 0,
		inflight: p
	});
	return p;
}
/** Hors de tout QueryClientProvider (tests de composants isoles) : client inerte, aucune lecture. */
var detachedClient = new QueryClient();
function useFeatureFlag(key) {
	const cached = cache.get(key);
	const contextClient = (0, import_react.useContext)(QueryClientContext);
	const { data: fromServer } = useQuery({
		queryKey: ["feature-flag", key],
		queryFn: () => getFlag(key),
		enabled: typeof window === "undefined" && !!contextClient,
		staleTime: TTL_MS
	}, contextClient ?? detachedClient);
	const [state, setState] = (0, import_react.useState)(() => {
		const fresh = !!cached && Date.now() - cached.fetchedAt < TTL_MS;
		if (typeof window !== "undefined" && fresh) return {
			enabled: cached.value.enabled,
			appliesSince: cached.value.appliesSince,
			loading: false
		};
		if (fromServer) return {
			enabled: fromServer.enabled,
			appliesSince: fromServer.appliesSince,
			loading: false
		};
		return {
			enabled: cached?.value.enabled ?? false,
			appliesSince: cached?.value.appliesSince ?? null,
			loading: true
		};
	});
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getFlag(key).then((v) => {
			if (!cancelled) setState({
				enabled: v.enabled,
				appliesSince: v.appliesSince,
				loading: false
			});
		});
		return () => {
			cancelled = true;
		};
	}, [key]);
	return state;
}
/** Force la relecture au prochain appel (utilisé par /admin/settings après toggle). */
function invalidateFeatureFlag(key) {
	cache.delete(key);
}
//#endregion
export { invalidateFeatureFlag as n, useFeatureFlag as r, getFlag as t };
