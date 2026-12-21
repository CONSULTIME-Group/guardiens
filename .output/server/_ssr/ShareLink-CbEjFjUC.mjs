import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Facebook } from "../_libs/lucide-react64.mjs";
import { t as Link2 } from "../_libs/lucide-react99.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MessageCircle } from "../_libs/lucide-react112.mjs";
import { t as Share2 } from "../_libs/lucide-react137.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ShareLink-CbEjFjUC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Boutons de partage génériques pour pages éditoriales (ville, race, article, guide…).
* Pour les annonces, utilisez plutôt ShareButtons (avec contexte garde et OG dédié).
*/
var ShareLink = ({ url, title, text, source = "editorial", compact = false, className }) => {
	const { toast } = useToast();
	const [copied, setCopied] = (0, import_react.useState)(false);
	const shareText = text || title;
	const trackedUrl = (channel) => {
		try {
			const u = new URL(url);
			u.searchParams.set("utm_source", channel);
			u.searchParams.set("utm_medium", "share");
			u.searchParams.set("utm_campaign", source);
			return u.toString();
		} catch {
			return url;
		}
	};
	const track = (channel) => {
		try {
			trackEvent("editorial_share_clicked", {
				source,
				metadata: {
					channel,
					url
				}
			});
		} catch {}
	};
	const open = (href) => window.open(href, "_blank", "noopener,noreferrer,width=600,height=600");
	const handleFacebook = () => {
		track("facebook");
		open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(trackedUrl("facebook"))}&quote=${encodeURIComponent(shareText)}`);
	};
	const handleWhatsapp = () => {
		track("whatsapp");
		open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${trackedUrl("whatsapp")}`)}`);
	};
	const handleEmail = () => {
		track("email");
		window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${trackedUrl("email")}`)}`;
	};
	const handleCopy = async () => {
		track("copy");
		try {
			await navigator.clipboard.writeText(trackedUrl("copy"));
			setCopied(true);
			toast({ title: "Lien copié" });
			setTimeout(() => setCopied(false), 1800);
		} catch {
			toast({
				title: "Impossible de copier",
				variant: "destructive"
			});
		}
	};
	const handleNative = async () => {
		track("native");
		if (navigator.share) try {
			await navigator.share({
				title,
				text: shareText,
				url: trackedUrl("native")
			});
		} catch {}
		else handleCopy();
	};
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex items-center gap-1 ${className || ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "ghost",
			size: "icon",
			className: "h-11 w-11",
			"aria-label": "Partager",
			onClick: handleNative,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "ghost",
			size: "icon",
			className: "h-11 w-11",
			"aria-label": "Copier le lien",
			onClick: handleCopy,
			children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4" })
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-wrap items-center gap-2 ${className || ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				className: "min-h-11",
				onClick: handleFacebook,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Facebook, { className: "w-4 h-4 mr-2" }), " Facebook"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				className: "min-h-11",
				onClick: handleWhatsapp,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4 mr-2" }), " WhatsApp"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				className: "min-h-11",
				onClick: handleEmail,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 mr-2" }), " Email"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				className: "min-h-11",
				onClick: handleCopy,
				children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 mr-2 text-success" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "w-4 h-4 mr-2" }), copied ? "Lien copié" : "Copier le lien"]
			})
		]
	});
};
//#endregion
export { ShareLink as t };
