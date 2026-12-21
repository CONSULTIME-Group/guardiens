import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "./react.mjs";
import { n as useLayoutEffect2 } from "./@radix-ui/react-accordion~AfterPaintExtras-BTJk5kMP~TestBadgesLongLabels-CcEk-Imd~toa~gyevm158+[...].mjs";
//#region node_modules/@radix-ui/react-use-size/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
function useSize(element) {
	const [size, setSize] = import_react.useState(void 0);
	useLayoutEffect2(() => {
		if (element) {
			const initialWidth = element.offsetWidth;
			const initialHeight = element.offsetHeight;
			setSize((previousSize) => {
				if (previousSize && previousSize.width === initialWidth && previousSize.height === initialHeight) return previousSize;
				return {
					width: initialWidth,
					height: initialHeight
				};
			});
			let lastWidth = initialWidth;
			let lastHeight = initialHeight;
			let rAF = 0;
			const resizeObserver = new ResizeObserver((entries) => {
				if (!Array.isArray(entries)) return;
				if (!entries.length) return;
				const entry = entries[0];
				window.cancelAnimationFrame(rAF);
				rAF = window.requestAnimationFrame(() => {
					let width;
					let height;
					if ("borderBoxSize" in entry) {
						const borderSizeEntry = entry["borderBoxSize"];
						const borderSize = Array.isArray(borderSizeEntry) ? borderSizeEntry[0] : borderSizeEntry;
						width = borderSize["inlineSize"];
						height = borderSize["blockSize"];
					} else {
						width = element.offsetWidth;
						height = element.offsetHeight;
					}
					if (width === lastWidth && height === lastHeight) return;
					lastWidth = width;
					lastHeight = height;
					setSize({
						width,
						height
					});
				});
			});
			resizeObserver.observe(element, { box: "border-box" });
			return () => {
				window.cancelAnimationFrame(rAF);
				resizeObserver.unobserve(element);
			};
		} else setSize(void 0);
	}, [element]);
	return size;
}
__name(useSize, "useSize");
//#endregion
export { useSize as t };
