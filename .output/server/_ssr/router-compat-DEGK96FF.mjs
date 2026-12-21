import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { c as reportSsrRedirect } from "./sink-OAbZut0p.mjs";
import { c as useRouter, n as Outlet } from "../_libs/@tanstack/react-router~server-CrLtxOXR~router-PbP2BJgw~_villeSlug-BlAlffy1~stats-DcTh~illfy7rx+[...].mjs";
import { a as useParams, i as useNavigate, r as useLinkProps, t as useLocation } from "../_libs/@tanstack/react-router~router-PbP2BJgw~_villeSlug-BlAlffy1~stats-DcThtsxU~_catSlug-D6~gn1ibrff+[...].mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-compat-DEGK96FF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Router-compat shim, bridges React Router v6 call sites to
* @tanstack/react-router without hand-rewriting every component.
*/
function parseTo(to) {
	const [beforeHash = "", hashStr] = (to ?? "").split("#");
	const [pathname, searchStr] = beforeHash.split("?");
	return {
		pathname: pathname || ".",
		...searchStr ? { search: Object.fromEntries(new URLSearchParams(searchStr)) } : {},
		...hashStr ? { hash: hashStr } : {}
	};
}
function withPrefix(value, prefix) {
	const bare = (value ?? "").replace(prefix === "?" ? /^\?+/ : /^#+/, "");
	return bare ? prefix + bare : "";
}
function useNavigate$1() {
	const tsNav = useNavigate();
	const router = useRouter();
	return (0, import_react.useCallback)((to, options) => {
		if (typeof to === "number") {
			router.history.go(to);
			return;
		}
		const { pathname, search, hash } = parseTo(to);
		tsNav({
			to: pathname,
			...search ? { search } : {},
			...hash ? { hash } : {},
			...options?.state !== void 0 ? { state: options.state } : {},
			...options?.replace !== void 0 ? { replace: options.replace } : {}
		});
	}, [tsNav, router]);
}
function useLocation$1() {
	const loc = useLocation();
	return (0, import_react.useMemo)(() => ({
		pathname: loc.pathname,
		search: withPrefix(loc.searchStr, "?"),
		hash: withPrefix(loc.hash, "#"),
		state: loc.state ?? null,
		key: loc.pathname + (loc.searchStr ?? "")
	}), [
		loc.pathname,
		loc.searchStr,
		loc.hash,
		loc.state
	]);
}
function useParams$1() {
	return useParams({ strict: false });
}
function useSearchParams() {
	const loc = useLocation();
	const nav = useNavigate();
	const router = useRouter();
	return [(0, import_react.useMemo)(() => new URLSearchParams(loc.searchStr ?? ""), [loc.searchStr]), (0, import_react.useCallback)((init, opts) => {
		const live = router.state.location;
		const current = new URLSearchParams(live.searchStr ?? "");
		const next = typeof init === "function" ? init(current) : init instanceof URLSearchParams ? init : new URLSearchParams(init);
		const searchObj = {};
		next.forEach((v, k) => {
			searchObj[k] = v;
		});
		nav({
			to: live.pathname,
			search: searchObj,
			...opts?.replace !== void 0 ? { replace: opts.replace } : {}
		});
	}, [nav, router])];
}
var Link = (0, import_react.forwardRef)(function Link({ to, replace, state, children, "aria-current": ariaCurrent, ...rest }, ref) {
	const { pathname, search, hash } = parseTo(to);
	const { "aria-current": _ariaCurrent, "data-status": _dataStatus, ...anchorProps } = useLinkProps({
		to: pathname,
		activeProps: {},
		...search ? { search } : {},
		...hash ? { hash } : {},
		...replace !== void 0 ? { replace } : {},
		...state !== void 0 ? { state } : {},
		...rest
	}, ref);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		...anchorProps,
		...ariaCurrent !== void 0 ? { "aria-current": ariaCurrent } : {},
		children
	});
});
function Navigate({ to, replace, state }) {
	if (typeof window === "undefined") reportSsrRedirect(to);
	const navigate = useNavigate$1();
	const sent = (0, import_react.useRef)(false);
	(0, import_react.useLayoutEffect)(() => {
		if (sent.current) return;
		sent.current = true;
		navigate(to, {
			...replace !== void 0 ? { replace } : {},
			...state !== void 0 ? { state } : {}
		});
	}, [
		to,
		replace,
		state,
		navigate
	]);
	return null;
}
var Outlet$1 = Outlet;
var NavLink = (0, import_react.forwardRef)(function NavLink({ to, end = false, caseSensitive = false, className, style, children, "aria-current": ariaCurrent = "page", ...rest }, ref) {
	const router = useRouter();
	let current = useLocation().pathname;
	let target = router.buildLocation({ to: parseTo(to).pathname }).pathname;
	if (!caseSensitive) {
		current = current.toLowerCase();
		target = target.toLowerCase();
	}
	const endSlash = target !== "/" && target.endsWith("/") ? target.length - 1 : target.length;
	const isActive = current === target || !end && current.startsWith(target) && current.charAt(endSlash) === "/";
	const renderProps = {
		isActive,
		isPending: false
	};
	const resolvedClassName = typeof className === "function" ? className(renderProps) : [className, isActive ? "active" : null].filter(Boolean).join(" ") || void 0;
	const resolvedStyle = typeof style === "function" ? style(renderProps) : style;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		ref,
		to,
		...resolvedClassName ? { className: resolvedClassName } : {},
		...resolvedStyle ? { style: resolvedStyle } : {},
		...isActive ? { "aria-current": ariaCurrent } : {},
		...rest,
		children: typeof children === "function" ? children(renderProps) : children
	});
});
//#endregion
export { useLocation$1 as a, useSearchParams as c, Outlet$1 as i, NavLink as n, useNavigate$1 as o, Navigate as r, useParams$1 as s, Link as t };
