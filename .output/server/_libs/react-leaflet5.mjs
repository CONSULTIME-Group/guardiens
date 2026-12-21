import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "./react.mjs";
import { i as createOverlayComponent, s as createElementObject } from "./react-leaflet__core.mjs";
import { t as require_leaflet_src } from "./leaflet.mjs";
//#region node_modules/react-leaflet/lib/Popup.js
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src(), 1);
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var Popup = createOverlayComponent(function createPopup(props, context) {
	const popup = new import_leaflet_src.Popup(props, context.overlayContainer);
	return createElementObject(popup, context);
}, function usePopupLifecycle(element, context, { position }, setOpen) {
	(0, import_react.useEffect)(function addPopup() {
		const { instance } = element;
		function onPopupOpen(event) {
			if (event.popup === instance) {
				instance.update();
				setOpen(true);
			}
		}
		function onPopupClose(event) {
			if (event.popup === instance) setOpen(false);
		}
		context.map.on({
			popupopen: onPopupOpen,
			popupclose: onPopupClose
		});
		if (context.overlayContainer == null) {
			if (position != null) instance.setLatLng(position);
			instance.openOn(context.map);
		} else context.overlayContainer.bindPopup(instance);
		return function removePopup() {
			context.map.off({
				popupopen: onPopupOpen,
				popupclose: onPopupClose
			});
			context.overlayContainer?.unbindPopup();
			context.map.removeLayer(instance);
		};
	}, [
		element,
		context,
		setOpen,
		position
	]);
});
//#endregion
export { Popup as t };
