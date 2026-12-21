import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/client-Bv9QVBNY.js
function createMemoryStorage() {
	const store = /* @__PURE__ */ new Map();
	return {
		get length() {
			return store.size;
		},
		clear() {
			store.clear();
		},
		getItem(key) {
			return store.has(key) ? store.get(key) : null;
		},
		key(index) {
			return Array.from(store.keys())[index] ?? null;
		},
		removeItem(key) {
			store.delete(key);
		},
		setItem(key, value) {
			store.set(key, String(value));
		}
	};
}
function canUseStorage(storage) {
	if (!storage) return false;
	try {
		const probeKey = "__guardiens_storage_probe__";
		storage.setItem(probeKey, "1");
		storage.removeItem(probeKey);
		return true;
	} catch {
		return false;
	}
}
function getSafeLocalStorage() {
	if (typeof window === "undefined") return createMemoryStorage();
	try {
		if (canUseStorage(window.localStorage)) return window.localStorage;
	} catch {}
	return createMemoryStorage();
}
function getSafeSessionStorage() {
	if (typeof window === "undefined") return createMemoryStorage();
	try {
		if (canUseStorage(window.sessionStorage)) return window.sessionStorage;
	} catch {}
	return createMemoryStorage();
}
function installStorageFallback() {
	if (typeof window === "undefined") return;
	if (!canUseStorage(window.localStorage)) Object.defineProperty(window, "localStorage", {
		configurable: true,
		value: createMemoryStorage()
	});
	if (!canUseStorage(window.sessionStorage)) Object.defineProperty(window, "sessionStorage", {
		configurable: true,
		value: createMemoryStorage()
	});
}
var supabase = createClient("https://erhccyqevdyevpyctsjj.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVyaGNjeXFldmR5ZXZweWN0c2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0MjMzMzQsImV4cCI6MjA4OTk5OTMzNH0.ltBQtcouoqd5tuv_wQXb92x5Q5YYa9mkEQvZUx0wLTY", { auth: {
	storage: getSafeLocalStorage(),
	persistSession: true,
	autoRefreshToken: true
} });
//#endregion
export { supabase as i, getSafeSessionStorage as n, installStorageFallback as r, getSafeLocalStorage as t };
