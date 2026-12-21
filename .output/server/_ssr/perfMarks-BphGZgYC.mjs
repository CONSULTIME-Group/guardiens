import { t as performance_default } from "../_libs/unenv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/perfMarks-BphGZgYC.js
var now = () => typeof performance_default !== "undefined" ? performance_default.now() : 0;
var currentPath = () => typeof window !== "undefined" ? window.location.pathname : "/";
/** Chemin d'arrivée du document, même si ce module se charge après une navigation interne. */
var initialPath = () => {
	try {
		const nav = performance_default.getEntriesByType("navigation")[0];
		if (nav?.name) return new URL(nav.name).pathname;
	} catch {}
	return currentPath();
};
/**
* Moment réel d'un changement d'adresse : le routeur met l'écran à jour dans
* une transition, après le chargement du fichier de la route ; l'adresse,
* elle, change tout de suite (pushState, popstate). Gardé par chemin.
*/
var urlChangedAt = /* @__PURE__ */ new Map();
function rememberUrlChange(url, replace = false) {
	try {
		if (url == null) return;
		const path = new URL(String(url), window.location.href).pathname;
		urlChangedAt.set(path, {
			at: now(),
			replace
		});
		if (urlChangedAt.size > 20) urlChangedAt.delete(urlChangedAt.keys().next().value);
	} catch {}
}
if (typeof window !== "undefined" && typeof history !== "undefined") try {
	const wrap = (name) => {
		const original = history[name].bind(history);
		history[name] = ((data, unused, url) => {
			rememberUrlChange(url, name === "replaceState");
			return original(data, unused, url);
		});
	};
	wrap("pushState");
	wrap("replaceState");
	window.addEventListener("popstate", () => rememberUrlChange(window.location.href));
} catch {}
var view = {
	seq: 0,
	nav: "hard",
	path: initialPath(),
	start: 0
};
var marked = /* @__PURE__ */ new Set();
var buffer = [];
var skipped = /* @__PURE__ */ new Map();
var pendingExtra = /* @__PURE__ */ new Map();
var listener = null;
/**
* Lot perf 20 : vues du document, de la plus ancienne à la plus récente (30
* au plus), pour ranger une interaction sous la page où elle a eu lieu.
*/
var VIEW_HISTORY_MAX = 30;
var viewHistory = [{ ...view }];
function rememberView(v) {
	const last = viewHistory[viewHistory.length - 1];
	if (last && last.seq === v.seq) viewHistory[viewHistory.length - 1] = { ...v };
	else viewHistory.push({ ...v });
	if (viewHistory.length > VIEW_HISTORY_MAX) viewHistory = viewHistory.slice(-30);
}
/**
* Lot perf 20 : vue affichée au moment `t` (performance.now()), la plus
* récente commencée avant ou à `t`. Une interaction qui précède toute vue
* connue (historique tronqué) retombe sur la plus ancienne gardée.
*/
function perfViewAt(t) {
	syncWithUrl();
	for (let i = viewHistory.length - 1; i >= 0; i--) if (viewHistory[i].start <= t) return { ...viewHistory[i] };
	return { ...viewHistory[0] ?? view };
}
/** Vue courante (copie). */
function currentPerfView() {
	return { ...view };
}
/**
* Changement de route. Même chemin : rien. Une redirection (replaceState,
* par exemple identifiant vers slug) prolonge la vue courante. Sinon la vue
* courante se termine et une vue « soft » commence au changement d'adresse.
*/
function markNavigation(path, at) {
	if (!path || path === view.path) return;
	const change = urlChangedAt.get(path);
	urlChangedAt.delete(path);
	const t = now();
	const fresh = change !== void 0 && t - change.at < 3e4 && change.at >= view.start;
	if (at === void 0 && fresh && change.replace) {
		view = {
			...view,
			path
		};
		rememberView(view);
		return;
	}
	const start = at ?? (fresh ? change.at : t);
	listener?.onViewEnd({ ...view }, start);
	view = {
		seq: view.seq + 1,
		nav: "soft",
		path,
		start
	};
	rememberView(view);
	marked = /* @__PURE__ */ new Set();
}
/** L'adresse a changé avant que le routeur l'annonce : on suit l'adresse. */
function syncWithUrl() {
	if (typeof window === "undefined") return;
	const cur = currentPath();
	if (cur !== view.path && urlChangedAt.has(cur)) markNavigation(cur);
}
/** Lot perf 15 : temps écoulé depuis le début de la vue, en ms entières. */
function perfViewElapsed() {
	syncWithUrl();
	return Math.max(0, Math.round(now() - view.start));
}
/**
* Jalon atteint dans la vue courante ; le premier de chaque nom compte seul.
* `detail.since` (lot perf 19) : origine du chrono à la place du début de la
* vue (moment du geste pour GESTURE_CARD) ; `detail.attr` : détail du jalon.
*/
function markMilestone(name, extra, at = now(), detail) {
	syncWithUrl();
	if (marked.has(name)) return;
	marked.add(name);
	const from = detail?.since ?? view.start;
	const m = {
		name,
		value: Math.max(0, at - from),
		view: { ...view },
		extra
	};
	if (detail?.attr) m.attr = detail.attr;
	if (listener) listener.onMilestone(m);
	else if (buffer.length < 20) buffer.push(m);
}
/**
* La vue a répondu sans jalon à mesurer (liste vide, erreur, autre onglet,
* recherche de gardiens) : elle ne compte pas comme un abandon.
*/
function skipMilestones(reason) {
	syncWithUrl();
	if (marked.has("FIRST_CARD") || marked.has("SIT_HERO")) return;
	marked.add("FIRST_CARD");
	marked.add("FIRST_CARD_PHOTO");
	const v = { ...view };
	if (listener) listener.onSkip?.(v, reason);
	else skipped.set(v.seq, reason);
}
/**
* Lot perf 19 : champs de la ligne de la vue courante (motifs des recherches,
* recherches évitées, geste), fusionnés jusqu'à l'envoi de la ligne.
*/
function setViewExtra(extra) {
	syncWithUrl();
	if (listener?.onExtra) {
		listener.onExtra({ ...view }, extra);
		return;
	}
	pendingExtra.set(view.seq, {
		...pendingExtra.get(view.seq) ?? {},
		...extra
	});
}
/** Abonnement du collecteur : rejoue les jalons déjà atteints. */
function subscribePerfMarks(l) {
	listener = l;
	for (const [seq, extra] of pendingExtra) if (seq === view.seq) l.onExtra?.({ ...view }, extra);
	pendingExtra.clear();
	while (buffer.length) l.onMilestone(buffer.shift());
	for (const [seq, reason] of skipped) l.onSkip?.({
		...view,
		seq
	}, reason);
	skipped.clear();
	return () => {
		if (listener === l) listener = null;
	};
}
//#endregion
export { perfViewElapsed as a, subscribePerfMarks as c, perfViewAt as i, markMilestone as n, setViewExtra as o, markNavigation as r, skipMilestones as s, currentPerfView as t };
