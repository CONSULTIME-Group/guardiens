import { n as LEADS_PERIODS, r as LEADS_TRACKING_START, t as DEFAULT_LEADS_PERIOD } from "./channelLeads-CGJ1DjMk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/trafficPeriod-D4BX3ivD.js
/**
* Lot TRF-6 (15/11/2026, maquette « Guardiens admin Trafic : actions et
* lecture en un écran », validée par Jérémie) : une seule période pour les
* trois onglets de /admin/traffic, portée par l'adresse (?periode=).
*/
var TRAFFIC_PERIODS = LEADS_PERIODS;
var DEFAULT_TRAFFIC_PERIOD = DEFAULT_LEADS_PERIOD;
var TRAFFIC_PERIOD_PARAM = "periode";
function trafficPeriodFromParam(param) {
	if (param === "suivi") return "suivi";
	const n = Number(param);
	return TRAFFIC_PERIODS.includes(n) ? n : DEFAULT_TRAFFIC_PERIOD;
}
/** Nombre de jours de la période : « suivi » compte du 12/11/2026 à aujourd'hui, bornes comprises. */
function trafficPeriodDays(p, now = /* @__PURE__ */ new Date()) {
	if (p !== "suivi") return p;
	const start = Date.parse(`${LEADS_TRACKING_START}T00:00:00+01:00`);
	return Math.max(1, Math.ceil((now.getTime() - start) / 864e5));
}
/**
* Durée exacte de la période, en jours décimaux : « suivi » part du 12/11/2026
* à minuit, heure de Paris. Sert les fenêtres glissantes (onglet Entonnoir),
* pour compter les mêmes inscrits que l'onglet Leads.
*/
function trafficPeriodSpanDays(p, now = /* @__PURE__ */ new Date()) {
	if (p !== "suivi") return p;
	const start = Date.parse(`${LEADS_TRACKING_START}T00:00:00+01:00`);
	return Math.max(1 / 24, (now.getTime() - start) / 864e5);
}
function trafficPeriodShortLabel(p) {
	return p === "suivi" ? "Depuis le suivi" : `${p} j`;
}
/** « en 4 jours », « en 30 jours » : complément de phrase des synthèses. */
function trafficPeriodPhrase(p, now = /* @__PURE__ */ new Date()) {
	const d = trafficPeriodDays(p, now);
	return p === "suivi" ? `depuis le 12/11 (${d} jour${d > 1 ? "s" : ""})` : `en ${d} jours`;
}
//#endregion
export { trafficPeriodFromParam as a, trafficPeriodSpanDays as c, trafficPeriodDays as i, TRAFFIC_PERIODS as n, trafficPeriodPhrase as o, TRAFFIC_PERIOD_PARAM as r, trafficPeriodShortLabel as s, DEFAULT_TRAFFIC_PERIOD as t };
