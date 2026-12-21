import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { a as useLocation$1, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { i as __exportAll } from "./heroBank-Cw4tEII8.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { u as useAlma } from "./AlmaContext-3ziw3f-P.mjs";
import { a as installPlatform, c as recordAppOpen, d as subscribeInstall, l as reminderDue, o as markInstallSuggestion, r as getInstallState } from "./pwa-install-CRaQ23e4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usePwaInstall-BKXzGDYq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var usePwaInstall_exports = /* @__PURE__ */ __exportAll({
	PwaInstallTracking: () => PwaInstallTracking,
	useAlmaInstallSuggestion: () => useAlmaInstallSuggestion,
	usePwaInstall: () => usePwaInstall
});
var usePwaInstall = () => (0, import_react.useSyncExternalStore)(subscribeInstall, getInstallState, getInstallState);
function PwaInstallTracking() {
	const { user } = useAuth();
	const { standalone } = usePwaInstall();
	(0, import_react.useEffect)(() => {
		if (user?.id && standalone) recordAppOpen(user.id);
	}, [user?.id, standalone]);
	return null;
}
/** Uses Alma's existing scheduler: never overrides another tip or a quiet setting. */
function useAlmaInstallSuggestion(enabled) {
	const { user, activeRole } = useAuth();
	const { pathname } = useLocation$1();
	const navigate = useNavigate$1();
	const { canPrompt, standalone, knownInstalled } = usePwaInstall();
	const { currentWhisper, queueWhisper, canEmit, dismissCurrent } = useAlma();
	const queued = (0, import_react.useRef)(false);
	const seen = (0, import_react.useRef)(null);
	const platform = installPlatform();
	const eligible = enabled && !!user?.id && pathname === "/dashboard" && platform.mobile && !platform.embedded && (canPrompt || platform.ios) && !standalone && !knownInstalled;
	(0, import_react.useEffect)(() => {
		if (currentWhisper?.metadata?.pwa_install !== true) return;
		if (!eligible || currentWhisper.metadata.member !== user?.id) {
			dismissCurrent("navigation");
			return;
		}
		if (seen.current === currentWhisper.id) return;
		seen.current = currentWhisper.id;
		markInstallSuggestion();
		trackEvent("pwa_install_suggestion_shown", { source: "alma_dashboard" });
	}, [
		currentWhisper,
		eligible,
		user?.id,
		dismissCurrent
	]);
	(0, import_react.useEffect)(() => {
		if (!eligible || currentWhisper || queued.current || !reminderDue()) return;
		const timer = window.setTimeout(() => {
			if (document.visibilityState !== "visible" || !reminderDue() || !canEmit("usage_nudge")) return;
			queued.current = true;
			queueWhisper({
				id: `pwa-install-${user.id}-${Date.now()}`,
				type: "usage_nudge",
				audience: activeRole,
				surface: "dashboard",
				priority: "P2",
				message: "Retrouvez Guardiens depuis une icône sur votre téléphone. Je vous montre comment l'ajouter ?",
				primaryAction: {
					label: "Installer Guardiens",
					actionId: "pwa_install_guide",
					onClick: () => navigate("/settings?section=installation")
				},
				allowNextTip: false,
				persistAcrossNavigation: false,
				autoDismissMs: 2e4,
				metadata: {
					pwa_install: true,
					member: user.id
				}
			});
		}, 3e4);
		return () => window.clearTimeout(timer);
	}, [
		eligible,
		currentWhisper,
		user?.id,
		activeRole,
		navigate,
		canEmit,
		queueWhisper
	]);
}
//#endregion
export { usePwaInstall as n, usePwaInstall_exports as r, useAlmaInstallSuggestion as t };
