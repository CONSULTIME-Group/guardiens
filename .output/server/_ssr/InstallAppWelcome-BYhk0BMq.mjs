import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as useLocation$1, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { a as installPlatform, n as firstInstallVisitDue, s as markInstallWelcome, t as declareInstalled, u as requestInstall } from "./pwa-install-CRaQ23e4.mjs";
import { n as usePwaInstall } from "./usePwaInstall-BKXzGDYq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InstallAppWelcome-BYhk0BMq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** First mobile visit, independent of Alma's frequency and install API support. */
function InstallAppWelcome({ paused }) {
	const { user } = useAuth();
	const { pathname } = useLocation$1();
	const navigate = useNavigate$1();
	const { standalone, knownInstalled, canPrompt } = usePwaInstall();
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [visible, setVisible] = (0, import_react.useState)(document.visibilityState === "visible");
	const firstVisit = (0, import_react.useRef)(!!user?.id && firstInstallVisitDue(user.id));
	const measured = (0, import_react.useRef)(false);
	const quietRoute = /^\/(messages|settings|onboarding|arrivee|bienvenue)(\/|$)|\/(create|edit)(\/|$)/.test(pathname);
	const show = !!user?.id && firstVisit.current && !dismissed && !paused && visible && !quietRoute && installPlatform().mobile && !standalone && !knownInstalled;
	(0, import_react.useEffect)(() => {
		const refresh = () => setVisible(document.visibilityState === "visible");
		document.addEventListener("visibilitychange", refresh);
		return () => document.removeEventListener("visibilitychange", refresh);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!show || measured.current || !user?.id) return;
		measured.current = true;
		markInstallWelcome(user.id);
	}, [show, user?.id]);
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "install-welcome-title",
		className: "mx-4 mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "install-welcome-title",
			className: "font-heading font-semibold",
			children: "Guardiens sur votre téléphone"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground mt-1",
			children: "Ajoutez Guardiens à votre écran d'accueil pour retrouver vos échanges et vos gardes depuis une icône, comme une app : accès direct et vos messages à portée de main. Les alertes (messages, annonces près de chez vous) s'activent ensuite, séparément."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: async () => {
						setDismissed(true);
						if (canPrompt) {
							const outcome = await requestInstall();
							if (outcome === "accepted" || outcome === "dismissed") return;
						}
						navigate("/settings?section=installation");
					},
					children: "Installer Guardiens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setDismissed(true),
					children: "Plus tard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: declareInstalled,
					children: "Déjà installée"
				})
			]
		})]
	});
}
//#endregion
export { InstallAppWelcome as default };
