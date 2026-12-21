import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StarRating-2SWAYTVT.js
var import_jsx_runtime = require_jsx_runtime();
var sizes = {
	sm: "h-4 w-4",
	md: "h-5 w-5",
	lg: "h-6 w-6"
};
var StarRating = ({ value, onChange, size = "md", readonly = false }) => {
	const sizeClass = sizes[size];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-center gap-0.5",
		children: [
			1,
			2,
			3,
			4,
			5
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			disabled: readonly,
			onClick: () => onChange?.(i),
			className: `${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"} transition-transform`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `${sizeClass} ${i <= value ? "fill-[#C4956A] text-[#C4956A]" : "fill-[#E6E2D9] text-[#E6E2D9]"}` })
		}, i))
	});
};
//#endregion
export { StarRating as t };
