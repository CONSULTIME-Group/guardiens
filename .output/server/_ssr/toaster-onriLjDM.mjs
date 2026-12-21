import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as ToastProvider, i as ToastDescription, o as ToastTitle, r as ToastClose, s as ToastViewport, t as Toast } from "./toast-B4BeOXcl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/toaster-onriLjDM.js
var import_jsx_runtime = require_jsx_runtime();
function Toaster() {
	const { toasts } = useToast();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToastProvider, { children: [toasts.map(function({ id, title, description, action, ...props }) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Toast, {
			...props,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-1",
					children: [title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastTitle, { children: title }), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastDescription, { children: description })]
				}),
				action,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastClose, {})
			]
		}, id);
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastViewport, {})] });
}
//#endregion
export { Toaster };
