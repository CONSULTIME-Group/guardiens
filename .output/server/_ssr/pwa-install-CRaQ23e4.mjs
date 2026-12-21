import { c as trackEvent, r as getDeviceContext } from "./analytics-B-PSPMub.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pwa-install-CRaQ23e4.js
var KNOWN_KEY = "guardiens_pwa_install_known";
var REMINDER_KEY = "guardiens_pwa_install_reminder";
var TWO_WEEKS = 12096e5;
var deferred = null;
var dispose;
var listeners = /* @__PURE__ */ new Set();
var state = {
	standalone: false,
	knownInstalled: false,
	canPrompt: false
};
var memory = /* @__PURE__ */ new Map();
function read(key) {
	try {
		return localStorage.getItem(key) ?? memory.get(key) ?? null;
	} catch {
		return memory.get(key) ?? null;
	}
}
function write(key, value) {
	memory.set(key, value);
	try {
		localStorage.setItem(key, value);
	} catch {}
}
function update(next) {
	state = {
		...state,
		...next
	};
	listeners.forEach((listener) => listener());
}
var getInstallState = () => state;
var subscribeInstall = (listener) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};
function installPlatform() {
	const context = getDeviceContext();
	const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
	return {
		ios: context?.os === "ios",
		mobile: context?.os === "ios" || context?.os === "android",
		embedded: /FBAN|FBAV|Instagram|\bLine\/|TikTok|; wv\)/i.test(ua)
	};
}
/** Capture the browser event before lazy routes mount. No service worker/cache. */
function initPwaInstall() {
	if (dispose || typeof window === "undefined") return;
	const display = window.matchMedia("(display-mode: standalone)");
	const minimal = window.matchMedia("(display-mode: minimal-ui)");
	const refresh = () => {
		const standalone = display.matches || minimal.matches || navigator.standalone === true;
		if (standalone) write(KNOWN_KEY, "1");
		update({
			standalone,
			knownInstalled: read(KNOWN_KEY) === "1"
		});
	};
	const onPrompt = (event) => {
		deferred = event;
		update({ canPrompt: true });
	};
	const onInstalled = () => {
		deferred = null;
		write(KNOWN_KEY, "1");
		update({
			canPrompt: false,
			knownInstalled: true
		});
		trackEvent("pwa_installed", { source: "browser_event" });
	};
	window.addEventListener("beforeinstallprompt", onPrompt);
	window.addEventListener("appinstalled", onInstalled);
	window.addEventListener("pageshow", refresh);
	display.addEventListener("change", refresh);
	minimal.addEventListener("change", refresh);
	refresh();
	dispose = () => {
		window.removeEventListener("beforeinstallprompt", onPrompt);
		window.removeEventListener("appinstalled", onInstalled);
		window.removeEventListener("pageshow", refresh);
		display.removeEventListener("change", refresh);
		minimal.removeEventListener("change", refresh);
	};
}
function reminderDue(now = Date.now()) {
	if (state.standalone || state.knownInstalled) return false;
	try {
		const value = JSON.parse(read(REMINDER_KEY) ?? "{}");
		return (Number(value.count) || 0) < 3 && (!value.last || now - Number(value.last) >= TWO_WEEKS);
	} catch {
		return false;
	}
}
function markInstallSuggestion(now = Date.now()) {
	let count = 0;
	try {
		count = Number(JSON.parse(read(REMINDER_KEY) ?? "{}").count) || 0;
	} catch {}
	write(REMINDER_KEY, JSON.stringify({
		last: now,
		count: count + 1
	}));
}
var firstInstallVisitDue = (userId) => read(`guardiens_pwa_welcome:${userId}`) !== "1";
function markInstallWelcome(userId) {
	write(`guardiens_pwa_welcome:${userId}`, "1");
	markInstallSuggestion();
	trackEvent("pwa_install_suggestion_shown", { source: "first_mobile_visit" });
}
function declareInstalled() {
	write(KNOWN_KEY, "1");
	update({ knownInstalled: true });
	trackEvent("pwa_install_declared", { source: "settings" });
}
async function requestInstall() {
	const prompt = deferred;
	if (!prompt || state.standalone) return "unavailable";
	deferred = null;
	update({ canPrompt: false });
	trackEvent("pwa_install_clicked", { source: "settings" });
	try {
		const choice = await prompt.prompt() ?? await prompt.userChoice;
		trackEvent("pwa_install_choice", {
			source: "settings",
			metadata: { outcome: choice.outcome }
		});
		return choice.outcome;
	} catch {
		return "error";
	}
}
function recordAppOpen(userId) {
	if (!state.standalone) return;
	const key = `guardiens_pwa_open:${userId}`;
	try {
		if (sessionStorage.getItem(key)) return;
		sessionStorage.setItem(key, "1");
	} catch {
		if (memory.has(key)) return;
		memory.set(key, "1");
	}
	trackEvent("pwa_app_open", { source: "standalone" });
}
//#endregion
export { installPlatform as a, recordAppOpen as c, subscribeInstall as d, initPwaInstall as i, reminderDue as l, firstInstallVisitDue as n, markInstallSuggestion as o, getInstallState as r, markInstallWelcome as s, declareInstalled as t, requestInstall as u };
