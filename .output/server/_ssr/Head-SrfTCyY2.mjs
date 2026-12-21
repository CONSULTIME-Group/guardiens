import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { o as reportSsrHeadTags } from "./sink-OAbZut0p.mjs";
import { n as retireHeadNode, t as markHeadNodeOwned } from "./headDom-G1e2XmHs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Head-SrfTCyY2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var textOf = (children) => import_react.Children.toArray(children).map((c) => typeof c === "string" || typeof c === "number" ? String(c) : "").join("");
var collect = (children, out) => {
	import_react.Children.forEach(children, (child) => {
		if (Array.isArray(child)) {
			collect(child, out);
			return;
		}
		if (!(0, import_react.isValidElement)(child)) return;
		const props = child.props ?? {};
		if (child.type === "title") {
			out.push({
				kind: "title",
				text: textOf(props.children)
			});
			return;
		}
		if (child.type === "meta" || child.type === "link") {
			const attrs = {};
			for (const [k, v] of Object.entries(props)) {
				if (k === "children" || v == null || typeof v === "object" || typeof v === "function") continue;
				attrs[k] = String(v);
			}
			out.push({
				kind: child.type === "meta" ? "meta" : "link",
				attrs
			});
			return;
		}
		if (child.type === "script") {
			const attrs = {};
			for (const [k, v] of Object.entries(props)) {
				if (k === "children" || k === "dangerouslySetInnerHTML" || v == null || typeof v === "object" || typeof v === "function") continue;
				attrs[k] = String(v);
			}
			const dsi = props.dangerouslySetInnerHTML;
			out.push({
				kind: "script",
				attrs,
				text: dsi?.__html ?? textOf(props.children)
			});
			return;
		}
		if (props.children) collect(props.children, out);
	});
};
var Head = ({ children }) => {
	const instanceId = (0, import_react.useId)().replace(/[^a-zA-Z0-9]/g, "");
	const previousTitle = (0, import_react.useRef)(null);
	const tags = [];
	collect(children, tags);
	const serialized = JSON.stringify(tags);
	if (typeof window === "undefined") reportSsrHeadTags(tags);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const parsed = JSON.parse(serialized);
		const marker = `head-${instanceId}`;
		const created = [];
		for (const tag of parsed) {
			if (tag.kind === "title") {
				if (previousTitle.current === null) previousTitle.current = document.title;
				document.title = tag.text;
				continue;
			}
			const el = document.createElement(tag.kind);
			for (const [k, v] of Object.entries(tag.attrs)) el.setAttribute(k === "className" ? "class" : k, v);
			if (tag.kind === "script") el.textContent = tag.text;
			if (tag.kind === "script" && tag.attrs.type === "application/ld+json") {
				const key = tag.attrs["data-head-key"];
				document.head.querySelectorAll("script[type=\"application/ld+json\"]").forEach((existing) => {
					if (created.includes(existing)) return;
					if (key && existing.getAttribute("data-head-key") === key || existing.textContent === tag.text) retireHeadNode(existing);
				});
			}
			el.setAttribute("data-head", marker);
			markHeadNodeOwned(el);
			document.head.appendChild(el);
			created.push(el);
		}
		return () => {
			created.forEach((el) => el.remove());
		};
	}, [serialized, instanceId]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (previousTitle.current !== null && typeof document !== "undefined") document.title = previousTitle.current;
		};
	}, []);
	return null;
};
//#endregion
export { Head as t };
