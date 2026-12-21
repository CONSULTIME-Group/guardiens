import { i as __toESM } from "../_runtime.mjs";
import { a as createPathComponent, d as extendContext, s as createElementObject } from "./react-leaflet__core.mjs";
import { t as updateCircle } from "./react-leaflet__core2.mjs";
import { t as require_leaflet_src } from "./leaflet.mjs";
//#region node_modules/react-leaflet/lib/Circle.js
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src(), 1);
var Circle = createPathComponent(function createCircle({ center, children: _c, ...options }, ctx) {
	const circle = new import_leaflet_src.Circle(center, options);
	return createElementObject(circle, extendContext(ctx, { overlayContainer: circle }));
}, updateCircle);
//#endregion
export { Circle as t };
