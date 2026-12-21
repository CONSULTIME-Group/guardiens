import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as ProfileSkeleton } from "./ProfileSkeleton-DvkEPQkK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Profile-VeVqhpd8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SitterProfilePage = lazyWithRetry(() => import("./SitterProfile-DCKK8x-y.mjs"), "SitterProfile");
var OwnerProfilePage = lazyWithRetry(() => import("./OwnerProfile-CD0jMchi.mjs"), "OwnerProfile");
var Profile = () => {
	const { activeRole } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
		name: "robots",
		content: "noindex, nofollow"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSkeleton, {}),
		children: activeRole === "owner" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerProfilePage, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitterProfilePage, {})
	})] });
};
//#endregion
export { Profile as default };
