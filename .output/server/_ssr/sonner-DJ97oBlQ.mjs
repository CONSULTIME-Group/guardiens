import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Toaster$1 } from "../_libs/sonner.mjs";
import { t as j } from "../_libs/next-themes.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sonner-DJ97oBlQ.js
var import_jsx_runtime = require_jsx_runtime();
var Toaster = ({ ...props }) => {
	const { theme = "system" } = j();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
		theme,
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
//#endregion
export { Toaster };
