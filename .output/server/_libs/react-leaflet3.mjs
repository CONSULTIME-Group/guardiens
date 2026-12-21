import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "./react.mjs";
import { a as createPathComponent, d as extendContext, i as createOverlayComponent, s as createElementObject } from "./react-leaflet__core.mjs";
import { t as updateCircle } from "./react-leaflet__core2.mjs";
import { t as require_leaflet_src } from "./leaflet.mjs";
//#region node_modules/react-leaflet/lib/CircleMarker.js
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src(), 1);
var CircleMarker = createPathComponent(function createCircleMarker({ center, children: _c, ...options }, ctx) {
	const marker = new import_leaflet_src.CircleMarker(center, options);
	return createElementObject(marker, extendContext(ctx, { overlayContainer: marker }));
}, updateCircle);
//#endregion
//#region node_modules/react-leaflet/lib/Tooltip.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var Tooltip = createOverlayComponent(function createTooltip(props, context) {
	const tooltip = new import_leaflet_src.Tooltip(props, context.overlayContainer);
	return createElementObject(tooltip, context);
}, function useTooltipLifecycle(element, context, { position }, setOpen) {
	(0, import_react.useEffect)(function addTooltip() {
		const container = context.overlayContainer;
		if (container == null) return;
		const { instance } = element;
		const onTooltipOpen = (event) => {
			if (event.tooltip === instance) {
				if (position != null) instance.setLatLng(position);
				instance.update();
				setOpen(true);
			}
		};
		const onTooltipClose = (event) => {
			if (event.tooltip === instance) setOpen(false);
		};
		container.on({
			tooltipopen: onTooltipOpen,
			tooltipclose: onTooltipClose
		});
		container.bindTooltip(instance);
		return function removeTooltip() {
			container.off({
				tooltipopen: onTooltipOpen,
				tooltipclose: onTooltipClose
			});
			if (container._map != null) container.unbindTooltip();
		};
	}, [
		element,
		context,
		setOpen,
		position
	]);
});
//#endregion
export { CircleMarker as n, Tooltip as t };
