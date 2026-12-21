//#region node_modules/.nitro/vite/services/ssr/assets/cookieConsent-B_6Kwywx.js
/**
* Consentement cookies (lot C1, décision du 29/09/2026 ; volet publicitaire
* ajouté le 31/10/2026 pour la campagne d'acquisition propriétaires).
*
* Google Analytics 4 et la mesure publicitaire Google Ads ne se chargent
* qu'après un accord explicite donné dans le bandeau. Chaque volet a sa propre
* réponse : une réponse absente laisse le volet bloqué. Choix conservé 6 mois,
* puis redemandé.
*/
var CONSENT_KEY = "guardiens_cookie_consent_v1";
function readRecord() {
	try {
		const raw = localStorage.getItem(CONSENT_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if ((Date.now() - parsed.timestamp) / 864e5 > 182) {
			localStorage.removeItem(CONSENT_KEY);
			return null;
		}
		return parsed;
	} catch {
		return null;
	}
}
function getStoredConsent() {
	return readRecord()?.value ?? null;
}
/** Réponse publicitaire : null quand elle n'a jamais été donnée. */
function getStoredAdsConsent() {
	const record = readRecord();
	if (!record) return null;
	return record.ads === "granted" || record.ads === "denied" ? record.ads : null;
}
function setStoredConsent(value, ads) {
	try {
		const previous = readRecord();
		const record = {
			value,
			ads: ads ?? previous?.ads,
			timestamp: Date.now()
		};
		localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
		window.dispatchEvent(new CustomEvent("consent-changed", { detail: {
			analytics: value,
			ads: record.ads ?? null
		} }));
	} catch {}
}
var GA_ID = "G-9JP4VR1RRP";
var ADS_ID = "AW-18547606637";
var SIGNUP_SEND_TO = "AW-18547606637/ZyrJCOqwr68dEO2ImIxF";
var ADS_REPORTED_PREFIX = "guardiens_ads_signup_reported_";
var gaLoaded = false;
var adsLoaded = false;
var gtagScriptLoaded = false;
function installGtagStub() {
	const w = window;
	w.dataLayer = w.dataLayer || [];
	if (typeof w.gtag !== "function") w.gtag = function gtag() {
		w.dataLayer.push(arguments);
	};
	return w.gtag;
}
/** Un seul chargement de gtag.js pour les deux destinations. */
function ensureGtagScript(id) {
	if (gtagScriptLoaded || typeof document === "undefined") return;
	gtagScriptLoaded = true;
	const s = document.createElement("script");
	s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
	s.async = true;
	document.head.appendChild(s);
}
function loadGoogleAnalytics() {
	if (gaLoaded || typeof window === "undefined") return;
	if (window[`ga-disable-${GA_ID}`]) return;
	gaLoaded = true;
	const gtag = installGtagStub();
	gtag("js", /* @__PURE__ */ new Date());
	gtag("config", GA_ID, {
		send_page_view: true,
		page_path: window.location.pathname + window.location.search,
		page_location: window.location.href,
		anonymize_ip: true,
		allow_google_signals: false,
		allow_ad_personalization_signals: false,
		cookie_expires: 34128e3
	});
	ensureGtagScript(GA_ID);
}
/**
* Mesure publicitaire Google Ads : autorise seulement le stockage publicitaire
* (cookie de conversion), jamais le partage de données ni la personnalisation.
*/
function enableAdsMeasurement() {
	if (typeof window === "undefined") return;
	const gtag = installGtagStub();
	gtag("consent", "update", { ad_storage: "granted" });
	if (adsLoaded) return;
	adsLoaded = true;
	gtag("js", /* @__PURE__ */ new Date());
	gtag("config", ADS_ID, {
		allow_google_signals: false,
		allow_ad_personalization_signals: false
	});
	ensureGtagScript(ADS_ID);
}
function disableAdsMeasurement() {
	if (typeof window === "undefined") return;
	const gtag = installGtagStub();
	gtag("set", "user_data", null);
	gtag("consent", "update", { ad_storage: "denied" });
}
/**
* Signale une inscription à Google Ads (conversion « Inscription
* propriétaire »), seulement si la mesure publicitaire a été acceptée.
* Une seule fois par compte : la clé locale évite un second envoi.
*/
function reportSignupConversion(userId) {
	if (typeof window === "undefined") return false;
	if (!userId) return false;
	if (getStoredAdsConsent() !== "granted") return false;
	const key = `${ADS_REPORTED_PREFIX}${userId}`;
	try {
		if (key && localStorage.getItem(key)) return false;
	} catch {}
	if (!adsLoaded) initConsentDefaults();
	enableAdsMeasurement();
	const gtag = window.gtag;
	if (typeof gtag !== "function") return false;
	gtag("event", "conversion", { send_to: SIGNUP_SEND_TO });
	try {
		if (key) localStorage.setItem(key, "1");
	} catch {}
	return true;
}
function trackGoogleAnalyticsPageView(path) {
	if (typeof window === "undefined") return;
	if (window[`ga-disable-${GA_ID}`]) return;
	const gtag = window.gtag;
	if (typeof gtag !== "function") return;
	gtag("event", "page_view", {
		send_to: GA_ID,
		page_path: path,
		page_location: `${window.location.origin}${path}`,
		page_title: document.title
	});
}
function disableGoogleAnalytics() {
	window[`ga-disable-${GA_ID}`] = true;
	const gtag = window.gtag;
	if (typeof gtag === "function") gtag("consent", "update", { analytics_storage: "denied" });
}
var DENIED = {
	analytics_storage: "denied",
	ad_storage: "denied",
	ad_user_data: "denied",
	ad_personalization: "denied"
};
/** Supprime les cookies _ga et _ga_* sur le domaine courant et ses parents. */
function deleteGaCookies() {
	if (typeof document === "undefined") return;
	const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n === "_ga" || n.startsWith("_ga_"));
	const parts = window.location.hostname.split(".");
	const domains = [""];
	for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
	for (const n of names) for (const d of domains) document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
}
/** Robots et Prerender : ni bandeau ni mesure, HTML servi identique. */
function isBotUserAgent(ua = typeof navigator !== "undefined" ? navigator.userAgent : "") {
	return /bot|crawl|spider|slurp|prerender|lighthouse|facebookexternalhit|embedly|preview/i.test(ua);
}
/** Consent Mode v2 à « denied », posé avant tout chargement de gtag.js. */
function initConsentDefaults() {
	if (typeof window === "undefined") return;
	installGtagStub()("consent", "default", {
		...DENIED,
		wait_for_update: 500
	});
}
/** Applique les deux réponses : chaque volet s'ouvre ou reste bloqué. */
function applyChoice(choice) {
	if (choice.analytics === "granted") {
		delete window[`ga-disable-${GA_ID}`];
		installGtagStub()("consent", "update", { analytics_storage: "granted" });
		loadGoogleAnalytics();
	} else {
		disableGoogleAnalytics();
		deleteGaCookies();
	}
	if (choice.ads === "granted") enableAdsMeasurement();
	else disableAdsMeasurement();
}
/** Applique un choix : accord, chargement ; refus ou retrait, coupure et effacement. */
function applyConsent(choice) {
	applyChoice(typeof choice === "string" ? {
		analytics: choice,
		ads: null
	} : choice);
}
/** Le bandeau doit-il s'afficher au démarrage ? */
function shouldShowBanner() {
	if (typeof window === "undefined") return false;
	if (isBotUserAgent()) return false;
	if (!readRecord()) return true;
	return getStoredAdsConsent() === null;
}
/** Rouvre le panneau depuis le lien « Gérer mes cookies ». */
function openCookiePreferences() {
	window.dispatchEvent(new CustomEvent("open-cookie-preferences"));
}
/**
* Démarrage : Consent Mode à « denied », puis chaque volet seulement si sa
* réponse est enregistrée. Sans choix, rien n'est chargé.
*/
function initConsent() {
	if (typeof window === "undefined") return;
	if (isBotUserAgent()) return;
	initConsentDefaults();
	const record = readRecord();
	if (record) applyChoice({
		analytics: record.value,
		ads: getStoredAdsConsent()
	});
	const w = window;
	if (w.__guardiensConsentListener) window.removeEventListener("consent-changed", w.__guardiensConsentListener);
	w.__guardiensConsentListener = (e) => applyConsent(e.detail);
	window.addEventListener("consent-changed", w.__guardiensConsentListener);
}
//#endregion
export { openCookiePreferences as a, shouldShowBanner as c, isBotUserAgent as i, trackGoogleAnalyticsPageView as l, getStoredConsent as n, reportSignupConversion as o, initConsent as r, setStoredConsent as s, getStoredAdsConsent as t };
