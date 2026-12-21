import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { i as isPricingActive, r as isPaywallInForce } from "./pricing-gUtb5pUh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useSubscriptionAccess-D-ZuhXI-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Accès complet du gardien (messagerie, candidatures). Aucune date codée en dur.
* - PRICING_IS_ACTIVE false : accès complet pour tous.
* - PRICING_IS_ACTIVE true :
*   propriétaire : accès complet ;
*   abonnement actif ou trial : accès complet ;
*   PRICING_ACTIVATION_DATE null ou future : accès complet pour tous
*   (avertissement journalisé si la date manque) ;
*   sinon, sans abonnement : pas d'accès. Le statut fondateur garde son badge.
*/
var useSubscriptionAccess = () => {
	const { user, activeRole } = useAuth();
	const [status, setStatus] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [hasAccess, setHasAccess] = (0, import_react.useState)(true);
	const effectiveRole = user?.role === "both" ? activeRole : user?.role;
	(0, import_react.useEffect)(() => {
		if (!user) {
			setStatus("never");
			setHasAccess(false);
			setLoading(false);
			return;
		}
		if (!isPricingActive()) {
			setStatus(effectiveRole === "owner" ? "owner" : "founder_grace");
			setHasAccess(true);
			setLoading(false);
			return;
		}
		const timeout = setTimeout(() => setLoading(false), 5e3);
		const load = async () => {
			try {
				const [profileRes, subRes] = await Promise.all([fetchMyProfile(user.id), supabase.from("subscriptions").select("status, expires_at").eq("user_id", user.id).maybeSingle()]);
				const isFounder = profileRes.data?.is_founder === true;
				const now = /* @__PURE__ */ new Date();
				const sub = subRes.data;
				const hasActiveSub = sub != null && (sub.status === "active" || sub.status === "trial" || sub.expires_at != null && new Date(sub.expires_at) > now);
				logger.warn("[useSubscriptionAccess] PRICING_IS_ACTIVE vaut true sans PRICING_ACTIVATION_DATE : accès complet maintenu");
				if (effectiveRole === "owner") {
					setStatus("owner");
					setHasAccess(true);
				} else if (hasActiveSub) {
					setStatus("premium");
					setHasAccess(true);
				} else if (!isPaywallInForce(null, now)) {
					setStatus("founder_grace");
					setHasAccess(true);
				} else {
					setStatus(isFounder ? "founder_expired" : "never");
					setHasAccess(false);
				}
			} catch (err) {
				logger.error("[useSubscriptionAccess] error", { err: String(err) });
				setStatus("never");
				setHasAccess(false);
			} finally {
				setLoading(false);
			}
		};
		load();
		return () => clearTimeout(timeout);
	}, [user, effectiveRole]);
	return {
		status,
		hasAccess,
		loading
	};
};
//#endregion
export { useSubscriptionAccess as t };
