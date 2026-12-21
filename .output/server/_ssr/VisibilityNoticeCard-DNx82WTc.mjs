import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VisibilityNoticeCard-DNx82WTc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot RGPD1 (08/12/2026) : le membre voit une fois le choix de visibilité de
* son profil (RGPD art. 25.2 : pas de publication à tous sans intervention de
* la personne). La carte disparaît dès que le choix est vu ou modifié ;
* notification_preferences.profile_visibility_seen_at en garde la trace.
*/
function VisibilityNoticeCard() {
	const { user } = useAuth();
	const [visibility, setVisibility] = (0, import_react.useState)(null);
	const [show, setShow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setShow(false);
		if (!user?.id) return;
		let current = true;
		(async () => {
			const { data, error } = await supabase.from("notification_preferences").select("profile_visibility, profile_visibility_seen_at").eq("user_id", user.id).maybeSingle();
			if (!current || error) return;
			const row = data;
			if (row?.profile_visibility_seen_at) return;
			setVisibility(row?.profile_visibility ?? "all");
			setShow(true);
		})();
		return () => {
			current = false;
		};
	}, [user?.id]);
	const markSeen = async () => {
		if (!user?.id) return;
		setShow(false);
		await supabase.from("notification_preferences").upsert({
			user_id: user.id,
			profile_visibility_seen_at: (/* @__PURE__ */ new Date()).toISOString(),
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}, { onConflict: "user_id" });
	};
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Visibilité de votre profil",
		className: "mx-4 md:mx-auto md:max-w-5xl mt-4 rounded-xl border border-border bg-card p-4 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-foreground",
			children: (visibility ?? "all") === "all" ? "Votre profil est visible par tous, y compris Google : votre prénom, votre photo, votre ville et votre présentation. Votre nom, votre email et votre adresse ne sont jamais publics." : "Votre profil est réservé aux membres connectés : il n'apparaît ni aux visiteurs ni dans les moteurs de recherche."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "default",
				onClick: markSeen,
				children: "C'est noté"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/settings?section=privacy",
					onClick: () => {
						markSeen();
					},
					children: "Changer ce réglage"
				})
			})]
		})]
	});
}
//#endregion
export { VisibilityNoticeCard as default };
