//#region node_modules/.nitro/vite/services/ssr/assets/logger-Yp1Jdho3.js
function createEntry(level, message, context) {
	return {
		level,
		message,
		context,
		timestamp: (/* @__PURE__ */ new Date()).toISOString()
	};
}
var logger = {
	info: (message, context) => (createEntry("info", message, context), void 0),
	warn: (message, context) => (createEntry("warn", message, context), void 0),
	error: (message, context) => (createEntry("error", message, context), void 0)
};
/**
* Global unhandled error catcher, attach once in main.tsx.
*/
function installGlobalErrorHandlers() {
	window.addEventListener("error", (event) => {
		logger.error("Unhandled error", {
			message: event.message,
			filename: event.filename,
			lineno: event.lineno,
			colno: event.colno
		});
	});
	window.addEventListener("unhandledrejection", (event) => {
		logger.error("Unhandled promise rejection", { reason: String(event.reason) });
	});
}
//#endregion
export { logger as n, installGlobalErrorHandlers as t };
