import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as onAppQueryCacheClear, r as getAppQueryClient } from "./appQueryClient-4f2i5rmK.mjs";
import { t as chunkArray } from "./chunkArray-DfayOfjt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/batchedReads-v9C0NTb0.js
/**
* Lectures groupées par identifiants (lot P1b).
*
* Les cartes du tableau de bord lisent les profils publics, les avis, les
* données d'affinité et les compétences d'autres membres. Chaque bloc
* faisait sa propre lecture `.in(...)`. Ici, un chargeur par source :
*  - les demandes émises dans la même fenêtre (40 ms) partent en UNE
*    lecture, par lots de 150 identifiants (limite de longueur d'URL) ;
*  - les identifiants déjà lus (5 min) ne sont jamais relus ;
*  - les colonnes sont communes à tous les lecteurs de la source.
* Aucun filtre ajouté au vivier : on lit exactement les identifiants
* demandés, les absents renvoient une liste vide.
*/
var WINDOW_MS = 40;
var TTL_MS = 3e5;
var BATCH = 150;
function createIdLoader(opts) {
	const batchSize = opts.batch ?? BATCH;
	const cache = /* @__PURE__ */ new Map();
	const inflight = /* @__PURE__ */ new Map();
	let queue = /* @__PURE__ */ new Set();
	let timer = null;
	let waiters = [];
	const fresh = (id) => {
		const c = cache.get(id);
		return !!c && Date.now() - c.at < TTL_MS;
	};
	const flush = async () => {
		timer = null;
		const ids = Array.from(queue);
		const myWaiters = waiters;
		queue = /* @__PURE__ */ new Set();
		waiters = [];
		try {
			const results = await Promise.all(chunkArray(ids, batchSize).map((batch) => {
				let q = supabase.from(opts.table).select(opts.columns).in(opts.idColumn, batch);
				if (opts.filter) q = opts.filter(q);
				return q;
			}));
			const err = results.find((r) => r?.error)?.error;
			if (err) throw err;
			const at = Date.now();
			const grouped = /* @__PURE__ */ new Map();
			for (const id of ids) grouped.set(id, []);
			for (const r of results) for (const row of r.data ?? []) {
				const k = row[opts.idColumn];
				if (grouped.has(k)) grouped.get(k).push(row);
			}
			for (const [id, rows] of grouped) cache.set(id, {
				at,
				rows
			});
			myWaiters.forEach((w) => w.resolve());
		} catch (e) {
			myWaiters.forEach((w) => w.reject(e));
		} finally {
			ids.forEach((id) => inflight.delete(id));
		}
	};
	const direct = async (wanted) => {
		const results = await Promise.all(chunkArray(wanted, batchSize).map((batch) => {
			let q = supabase.from(opts.table).select(opts.columns).in(opts.idColumn, batch);
			if (opts.filter) q = opts.filter(q);
			return q;
		}));
		const err = results.find((r) => r?.error)?.error;
		if (err) throw err;
		const out = /* @__PURE__ */ new Map();
		for (const id of wanted) out.set(id, []);
		for (const r of results) for (const row of r.data ?? []) out.get(row[opts.idColumn])?.push(row);
		return out;
	};
	const load = async (ids) => {
		const wanted = Array.from(new Set(ids.filter(Boolean)));
		if (wanted.length === 0) return /* @__PURE__ */ new Map();
		if (!getAppQueryClient()) return direct(wanted);
		const prior = opts.waitFor?.();
		if (prior) await prior.catch(() => void 0);
		const pending = [];
		const missing = wanted.filter((id) => !fresh(id) && !inflight.has(id));
		if (missing.length > 0) {
			const p = new Promise((resolve, reject) => waiters.push({
				resolve,
				reject
			}));
			missing.forEach((id) => {
				queue.add(id);
				inflight.set(id, p);
			});
			if (!timer) timer = setTimeout(() => {
				flush();
			}, WINDOW_MS);
		}
		for (const id of wanted) {
			const p = inflight.get(id);
			if (p && !pending.includes(p)) pending.push(p);
		}
		await Promise.all(pending);
		const out = /* @__PURE__ */ new Map();
		for (const id of wanted) out.set(id, (cache.get(id)?.rows ?? []).map((r) => ({ ...r })));
		return out;
	};
	return {
		load,
		async rows(ids) {
			try {
				const m = await load(ids);
				return {
					data: Array.from(m.values()).flat(),
					error: null
				};
			} catch (error) {
				return {
					data: [],
					error
				};
			}
		},
		prime(rows, ids) {
			if (!getAppQueryClient()) return;
			const at = Date.now();
			const grouped = /* @__PURE__ */ new Map();
			for (const id of ids ?? []) grouped.set(id, []);
			for (const row of rows) {
				const k = row[opts.idColumn];
				if (!k) continue;
				if (!grouped.has(k)) grouped.set(k, []);
				grouped.get(k).push(row);
			}
			for (const [id, r] of grouped) cache.set(id, {
				at,
				rows: r
			});
		},
		clear() {
			cache.clear();
		}
	};
}
/** Profils publics d'autres membres (vue public_profiles). */
var PUBLIC_PROFILE_COLUMNS = "id, first_name, avatar_url, city, postal_code, departement_code, latitude_approx, longitude_approx, identity_verified, profile_completion, role, completed_sits_count, skill_categories, custom_skills";
var publicProfilesPrimer = null;
/** Le vivier de gardiens signale sa lecture en cours (fetchSitterPool). */
function setPublicProfilesPrimer(p) {
	publicProfilesPrimer = p;
}
var publicProfilesLoader = createIdLoader({
	table: "public_profiles",
	idColumn: "id",
	columns: PUBLIC_PROFILE_COLUMNS,
	waitFor: () => publicProfilesPrimer
});
/** Avis publiés reçus par des membres. */
var publishedReviewsLoader = createIdLoader({
	table: "reviews",
	idColumn: "reviewee_id",
	columns: "reviewee_id, overall_rating",
	filter: (q) => q.eq("published", true)
});
/** Données d'affinité des gardiens (vue sitter_profiles_affinity, toutes colonnes). */
var sitterAffinityLoader = createIdLoader({
	table: "sitter_profiles_affinity",
	idColumn: "user_id",
	columns: "*",
	batch: 350
});
/** Compétences publiques des gardiens. */
var sitterCompetencesLoader = createIdLoader({
	table: "public_sitter_profiles",
	idColumn: "user_id",
	columns: "user_id, competences"
});
/** Vide tous les chargeurs (déconnexion, tests). */
function clearBatchedReads() {
	publicProfilesLoader.clear();
	publishedReviewsLoader.clear();
	sitterAffinityLoader.clear();
	sitterCompetencesLoader.clear();
}
onAppQueryCacheClear(clearBatchedReads);
//#endregion
export { sitterAffinityLoader as a, setPublicProfilesPrimer as i, publicProfilesLoader as n, sitterCompetencesLoader as o, publishedReviewsLoader as r, PUBLIC_PROFILE_COLUMNS as t };
