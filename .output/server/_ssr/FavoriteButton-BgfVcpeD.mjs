import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { n as useIsFavorite, r as useToggleFavorite } from "./useFavorites-DD7ueJnU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FavoriteButton-BgfVcpeD.js
var import_jsx_runtime = require_jsx_runtime();
var FavoriteButton = ({ targetType, targetId, size = "sm", className = "", anonRedirect }) => {
	const { user } = useAuth();
	const isFavorite = useIsFavorite(targetType, targetId);
	const { mutate, isPending } = useToggleFavorite();
	const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
	const btnSize = size === "sm" ? "p-1.5 min-h-11 min-w-11 inline-flex items-center justify-center" : "p-2 min-h-11 min-w-11 inline-flex items-center justify-center";
	if (!user) {
		if (!anonRedirect) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: `/inscription?redirect=${encodeURIComponent(anonRedirect)}`,
			onClick: (e) => e.stopPropagation(),
			className: `${btnSize} rounded-full transition-all hover:scale-110 text-muted-foreground bg-background/80 hover:bg-muted ${className}`,
			"aria-label": "Créer un compte pour ajouter aux favoris",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: iconSize })
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled: isPending,
		onClick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			mutate({
				targetType,
				targetId,
				isFavorite
			}, { onSuccess: () => {
				toast.success(isFavorite ? "Retiré des favoris" : "Ajouté aux favoris");
			} });
		},
		className: `${btnSize} rounded-full transition-all hover:scale-110 ${isFavorite ? "text-red-500 bg-red-50 hover:bg-red-100" : "text-muted-foreground bg-background/80 hover:bg-muted"} ${className}`,
		"aria-label": isFavorite ? "Retirer des favoris" : "Ajouter aux favoris",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `${iconSize} ${isFavorite ? "fill-current" : ""}` })
	});
};
//#endregion
export { FavoriteButton as t };
