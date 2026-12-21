import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { n as reloadOnceForStaleChunk, t as isStaleChunkError } from "./staleChunk-BYtTq_5m.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Puzzle } from "../_libs/lucide-react125.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ErrorBoundary-VIOYTXQ4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.state = {
			hasError: false,
			error: null,
			reportSent: false,
			errorId: null
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			error
		};
	}
	componentDidCatch(error, info) {
		if (isStaleChunkError(error) && reloadOnceForStaleChunk()) return;
		const errorId = Math.random().toString(36).slice(2, 10).toUpperCase();
		const errorName = error?.name || "Unknown error";
		const errorMessage = error?.message || "Unknown error message";
		const title = `🛑 [ErrorBoundary] ${errorName}: ${errorMessage}`;
		if (typeof console.groupCollapsed === "function") {
			console.groupCollapsed(`%c${title}`, "color:#dc2626;font-weight:bold;");
			console.error("Référence :", errorId);
			console.error("Message   :", errorMessage);
			if (error.stack) console.error("Stack     :\n" + error.stack);
			if (info.componentStack) console.error("Component stack :" + info.componentStack);
			console.groupEnd();
		} else console.error(title, {
			errorId,
			stack: error.stack,
			componentStack: info.componentStack
		});
		this.setState({ errorId });
		const componentName = (() => {
			return (info.componentStack ?? "").match(/^\s*(?:in\s+|at\s+)?([A-Z][A-Za-z0-9_]+)/m)?.[1] ?? null;
		})();
		reportError(error, {
			source: "ErrorBoundary",
			component: componentName,
			componentStack: info.componentStack?.slice(0, 1500),
			errorId
		});
	}
	handleReset = () => {
		if (isStaleChunkError(this.state.error)) {
			window.location.reload();
			return;
		}
		this.setState({
			hasError: false,
			error: null,
			reportSent: false,
			errorId: null
		});
	};
	handleReport = () => {
		if (this.state.error) {
			reportError(this.state.error, {
				source: "ErrorBoundary:user_signal",
				errorId: this.state.errorId,
				userInitiated: true
			});
			this.setState({ reportSent: true });
		}
	};
	render() {
		if (this.state.hasError) {
			if (this.props.fallback) return this.props.fallback;
			const message = this.state.error?.message ?? "";
			if (message.includes("Component is not a function") || message.includes("Element type is invalid") || message.includes("is not a function") && message.includes("Component")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-full rounded-lg border border-border bg-muted/30 px-4 py-4 sm:px-5 sm:py-5",
				role: "alert",
				"aria-live": "polite",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3 sm:gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "shrink-0 rounded-full bg-muted p-2 sm:p-2.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Puzzle, {
							className: "h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-sm sm:text-base font-semibold text-foreground leading-tight",
									children: "Cette section n'a pas pu s'afficher"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs sm:text-sm text-muted-foreground",
									children: "Un composant n'a pas été chargé correctement. Le reste de la page reste accessible."
								}),
								this.state.errorId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] sm:text-xs text-muted-foreground/60 font-mono pt-0.5",
									children: ["Référence : ", this.state.errorId]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-1.5 pt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: this.handleReset,
								className: "h-7 px-2.5 text-xs gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3.5 w-3.5" }), " Réessayer"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: this.handleReport,
								disabled: this.state.reportSent,
								className: "h-7 px-2.5 text-xs gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-3.5 w-3.5" }), this.state.reportSent ? "Signalé" : "Signaler"]
							})]
						})]
					})]
				})
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-h-[60vh] flex flex-col items-center justify-center gap-5 p-8 text-center bg-background",
				role: "alert",
				"aria-live": "assertive",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-full bg-destructive/10 p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-10 w-10 text-destructive" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 max-w-md",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-heading text-2xl font-bold text-foreground",
								children: "Une erreur inattendue est survenue"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Désolés pour la gêne. Notre équipe a été automatiquement prévenue et travaille à corriger ce problème."
							}),
							this.state.errorId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground/70 font-mono pt-1",
								children: ["Référence : ", this.state.errorId]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row gap-2 mt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: this.handleReset,
								className: "gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Réessayer"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => window.location.assign("/"),
								className: "gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4" }), " Retour à l'accueil"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: this.handleReport,
								disabled: this.state.reportSent,
								className: "gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), this.state.reportSent ? "Signalement envoyé" : "Signaler le problème"]
							})
						]
					}),
					false
				]
			});
		}
		return this.props.children;
	}
};
//#endregion
export { ErrorBoundary as t };
