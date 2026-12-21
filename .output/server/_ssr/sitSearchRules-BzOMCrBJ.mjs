//#region node_modules/.nitro/vite/services/ssr/assets/sitSearchRules-BzOMCrBJ.js
/**
* Lieu d'une garde et périmètre France, source unique (lot A5, audit Alma du
* 14/10/2026 ; décision de Jérémie du 14/10/2026 : l'outre-mer suit la règle du
* site). Partagé par le moteur d'annonces (src/lib/sitSearchRules.ts le
* réexporte) et par Alma (_shared/alma-truth.ts) : la Polynésie française et
* les territoires hors départements vont sur la page internationale, pour le
* site comme pour Alma. Module pur, sans import.
*
*  - France : pays du lieu résolu === "FR" strictement. Un pays absent n'est
*    pas la France.
*  - Hors de France : pays du lieu résolu connu et différent de "FR" (règle de
*    /annonces/international, src/lib/intlSitSearch.ts).
*  - Lieu de garde : commune de l'annonce quand elle en nomme une autre que
*    le profil du propriétaire, sinon profil public du propriétaire, repli sur
*    l'annonce si la ville du profil manque (lot RCH11). Voir resolveSitPlace.
*/
/** Codes pays servis comme France. */
var FRANCE_COUNTRY_CODES = ["FR"];
var cleanPlaceText = (v) => {
	if (typeof v !== "string") return "";
	const t = v.trim();
	const l = t.toLowerCase();
	return t && l !== "null" && l !== "undefined" ? t : "";
};
var normDept = (d) => {
	const v = (d ?? "").trim().toUpperCase();
	if (!v) return null;
	return /^\d$/.test(v) ? `0${v}` : v;
};
var deptFromPostalStrict = (postal) => {
	const p = cleanPlaceText(postal);
	if (!/^\d{5}$/.test(p)) return null;
	return p.startsWith("97") || p.startsWith("98") ? p.slice(0, 3) : p.slice(0, 2);
};
/** Pays servi comme France (code ISO, casse et espaces ignorés). */
function isFranceCountry(code) {
	return FRANCE_COUNTRY_CODES.includes((code ?? "").trim().toUpperCase());
}
/** Nom de commune réduit à ses lettres (accents, casse, chiffres, tirets et espaces retirés). */
var communeKey = (v) => cleanPlaceText(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").replace(/[^a-z]/g, "");
/**
* Lieu de garde (lot RCH11, décision de Jérémie du 30/11/2026 : « si
* l'annonce dit Marlhes, c'est Marlhes » ; remplace la règle du 10/10/2026
* « la ville du proprio c'est la base »).
*  - L'annonce nomme une autre commune que le profil du propriétaire : la
*    commune de l'annonce, avec le pays de l'annonce (sinon celui du profil) ;
*    département non repris, car sits.departement_code est recopié du profil
*    par trg_sits_departement_code et désignerait le département du domicile.
*  - Même commune écrite autrement (« Vabres l'abbaye », « Brassac 82 ») ou
*    annonce sans ville : le profil du propriétaire (ville, pays, département
*    ou code postal du même profil), écrit proprement.
*  - Profil sans ville : repli entier sur l'annonce.
* Jamais de pays FR déduit d'un pays absent.
*/
function resolveSitPlace(s) {
	const o = s.owner ?? null;
	const oCity = cleanPlaceText(o?.city);
	const oCountry = cleanPlaceText(o?.country).toUpperCase() || null;
	const sCity = cleanPlaceText(s.city);
	const sCountry = cleanPlaceText(s.country).toUpperCase() || null;
	if (sCity && oCity && communeKey(sCity) && communeKey(sCity) !== communeKey(oCity)) return {
		city: sCity,
		country: sCountry || oCountry,
		dept: null,
		source: "sit"
	};
	if (oCity) {
		const country = oCountry || sCountry;
		return {
			city: oCity,
			country,
			dept: isFranceCountry(country) ? normDept(o?.departement_code) ?? deptFromPostalStrict(o?.postal_code) : null,
			source: "owner"
		};
	}
	if (sCity || sCountry) {
		const dept = isFranceCountry(sCountry) ? normDept(s.departement_code) : null;
		return {
			city: sCity || null,
			country: sCountry,
			dept,
			source: "sit"
		};
	}
	return {
		city: null,
		country: null,
		dept: null,
		source: "none"
	};
}
/** France stricte sur le lieu résolu (pays du propriétaire, sinon de l'annonce). */
var isFrancePlace = (s) => isFranceCountry(resolveSitPlace(s).country);
/** Hors de France : pays connu et différent de la France (page internationale). */
var isAbroadPlace = (s) => {
	const c = resolveSitPlace(s).country;
	return !!c && !isFranceCountry(c);
};
/**
* Règles uniques du moteur d'annonces (lot L1, 10/10/2026).
*
* Partagées par la recherche (SearchSitter), /annonces, /annonces/international,
* la vitrine internationale et le compteur de la page d'accueil, pour que tous
* les compteurs portent sur la même population.
*
*  - Ouverte : publiée, candidatures acceptées, fin >= aujourd'hui (Europe/Paris,
*    date de fin incluse) ou fin non renseignée.
*  - France : country === "FR" strictement. Un pays absent n'est pas la France.
*  - Lieu de garde : commune de l'annonce quand elle en nomme une autre que
*    le profil du propriétaire, sinon profil public du propriétaire, repli sur
*    l'annonce si la ville du profil manque. Voir resolveSitPlace.
*    (Historique : annonce d'abord en L1, propriétaire d'abord du 10/10/2026
*    au 30/11/2026, commune de l'annonce d'abord depuis le lot RCH11.)
*  - Rayon : uniquement les annonces dont les coordonnées approximatives de la
*    commune sont vérifiées et à une distance <= rayon. Aucune autre inclusion.
*/
/** Date du jour à Paris, AAAA-MM-JJ. */
function parisTodayIso(now = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Paris",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const get = (t) => parts.find((p) => p.type === t)?.value ?? "";
	return `${get("year")}-${get("month")}-${get("day")}`;
}
var isFranceSit = (s) => isFranceCountry(s.country);
var isOpenSit = (s, today) => s.status === "published" && s.accepting_applications !== false && (!s.end_date || s.end_date.slice(0, 10) >= today);
/** Fin passée (date de fin strictement avant aujourd'hui à Paris). */
var isEndedSit = (s, today) => !!s.end_date && s.end_date.slice(0, 10) < today;
/**
* Annonce non ouverte (grisée, jamais comptée ouverte) : toute annonce qui
* n'est pas ouverte au sens de isOpenSit, statuts confirmés/en cours exclus
* (ils ont leur propre état « pourvue »).
*/
var isPastSit = (s, today) => {
	if (s.status === "confirmed" || s.status === "in_progress") return false;
	return !isOpenSit(s, today);
};
/** Clé de géocodage du lieu résolu, null si la commune manque. */
function sitGeocodeKey(s) {
	const p = resolveSitPlace(s);
	if (!p.city || p.city.length < 2) return null;
	return {
		city: p.city,
		country: p.country
	};
}
var sitGeocodeKeyString = (s) => {
	const k = sitGeocodeKey(s);
	return k ? `${k.city.toLowerCase()}::${(k.country ?? "").toLowerCase()}` : null;
};
function checkGeocodedPoint(place, pointDept) {
	if (!isFranceCountry(place.country) || !place.dept) return "not_applicable";
	const pd = normDept(pointDept);
	if (!pd) return "unverifiable";
	return pd === normDept(place.dept) ? "verified" : "mismatch";
}
var pointUsable = (c) => c === "verified" || c === "not_applicable";
/** Inclusion stricte dans un rayon : coordonnées vérifiées et distance <= rayon. */
function isWithinRadius(distanceKm, radiusKm) {
	return typeof distanceKm === "number" && Number.isFinite(distanceKm) && distanceKm <= radiusKm;
}
/**
* Département d'un point (centre approximatif d'une commune française), par
* geo.api.gouv.fr. Mis en cache pour la session ; null si inconnu ou en erreur
* (aucune incohérence n'est alors déclarée).
*/
var communeDeptCache = /* @__PURE__ */ new Map();
var COMMUNE_DEPT_KEY = "guardiens_commune_dept_v1";
var COMMUNE_DEPT_TTL_MS = 2592e6;
var communeDeptStore = null;
function readCommuneDeptStore() {
	if (communeDeptStore) return communeDeptStore;
	communeDeptStore = {};
	try {
		const raw = typeof localStorage !== "undefined" ? localStorage.getItem(COMMUNE_DEPT_KEY) : null;
		const parsed = raw ? JSON.parse(raw) : null;
		const now = Date.now();
		if (parsed && typeof parsed === "object") {
			for (const [k, v] of Object.entries(parsed)) if (v && typeof v.d === "string" && now - (v.t || 0) < COMMUNE_DEPT_TTL_MS) communeDeptStore[k] = v;
		}
	} catch {}
	return communeDeptStore;
}
function rememberCommuneDept(key, dept) {
	const store = readCommuneDeptStore();
	store[key] = {
		d: dept,
		t: Date.now()
	};
	try {
		const entries = Object.entries(store).sort((a, b) => b[1].t - a[1].t).slice(0, 600);
		localStorage.setItem(COMMUNE_DEPT_KEY, JSON.stringify(Object.fromEntries(entries)));
	} catch {}
}
var communeActive = 0;
var communeQueue = [];
function acquireCommuneSlot() {
	if (communeActive < 4) {
		communeActive++;
		return Promise.resolve();
	}
	return new Promise((resolve) => communeQueue.push(() => {
		communeActive++;
		resolve();
	}));
}
function releaseCommuneSlot() {
	communeActive--;
	communeQueue.shift()?.();
}
function communeDeptFromCoords(lat, lng) {
	const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
	const hit = communeDeptCache.get(key);
	if (hit) return hit;
	const stored = readCommuneDeptStore()[key];
	if (stored) {
		const p = Promise.resolve(stored.d);
		communeDeptCache.set(key, p);
		return p;
	}
	const p = (async () => {
		await acquireCommuneSlot();
		try {
			const r = await fetch(`https://geo.api.gouv.fr/communes?lat=${lat}&lon=${lng}&fields=codeDepartement&format=json`, { signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(5e3) : void 0 });
			if (!r.ok) return null;
			const data = await r.json();
			const dept = Array.isArray(data) && data[0]?.codeDepartement ? String(data[0].codeDepartement) : null;
			if (dept) rememberCommuneDept(key, dept);
			return dept;
		} catch {
			return null;
		} finally {
			releaseCommuneSlot();
		}
	})();
	communeDeptCache.set(key, p);
	return p;
}
/** Lecture paginée stable : pages de 1 000 jusqu'à la dernière page incomplète. */
var SIT_POOL_PAGE = 1e3;
var MAX_PAGES = 20;
async function fetchAllPages(page) {
	const rows = [];
	for (let p = 0; p < MAX_PAGES; p++) {
		const from = p * SIT_POOL_PAGE;
		const { data, error } = await page(from, from + SIT_POOL_PAGE - 1);
		if (error) return {
			rows,
			error,
			truncated: false
		};
		const batch = data ?? [];
		rows.push(...batch);
		if (batch.length < 1e3) return {
			rows,
			error: null,
			truncated: false
		};
	}
	console.warn(`[sit-pool] ${MAX_PAGES} pages lues, jeu tronqué.`);
	return {
		rows,
		error: null,
		truncated: true
	};
}
/**
* Lecture `.in()` découpée : paquets de `chunkSize` identifiants (URL courte),
* chaque paquet lu par pages de 1 000 (aucune borne PostgREST silencieuse).
* `build(chunk)` doit renvoyer une requête triée sur une colonne unique.
*/
async function fetchInChunks(ids, build, chunkSize = 150) {
	const unique = Array.from(new Set(ids.filter(Boolean)));
	const out = [];
	let truncated = false;
	for (let i = 0; i < unique.length; i += chunkSize) {
		const chunk = unique.slice(i, i + chunkSize);
		const res = await fetchAllPages((from, to) => build(chunk, from, to));
		if (res.error) return {
			data: out,
			error: res.error,
			truncated
		};
		out.push(...res.rows);
		truncated = truncated || res.truncated;
	}
	return {
		data: out,
		error: null,
		truncated
	};
}
//#endregion
export { isAbroadPlace as a, isFranceSit as c, isWithinRadius as d, parisTodayIso as f, sitGeocodeKeyString as g, sitGeocodeKey as h, fetchInChunks as i, isOpenSit as l, resolveSitPlace as m, communeDeptFromCoords as n, isEndedSit as o, pointUsable as p, fetchAllPages as r, isFrancePlace as s, checkGeocodedPoint as t, isPastSit as u };
