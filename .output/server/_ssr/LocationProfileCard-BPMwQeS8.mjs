import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/LocationProfileCard-BPMwQeS8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fields = [
	{
		key: "neighborhood_type",
		label: "Quartier"
	},
	{
		key: "nature_access",
		label: "Nature"
	},
	{
		key: "amenities",
		label: "Services"
	},
	{
		key: "transport",
		label: "Transports"
	},
	{
		key: "activities",
		label: "Activités"
	}
];
var LocationProfileCard = ({ city, postalCode, onUseDescription, editable = false }) => {
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(false);
	const [used, setUsed] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const fetchProfile = async (forceRegenerate = false) => {
		if (!city || !postalCode || postalCode.length < 4) return;
		setLoading(true);
		setError(false);
		setUsed(false);
		try {
			const { data, error: fnError } = await supabase.functions.invoke("generate-location-profile", { body: {
				city: city.trim(),
				postal_code: postalCode.trim()
			} });
			if (fnError || data?.error) setError(true);
			else setProfile(data);
		} catch {
			setError(true);
		}
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		fetchProfile();
	}, [city, postalCode]);
	if (!city || !postalCode || postalCode.length < 4) return null;
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-4 rounded-lg border border-border bg-accent/50 p-4 animate-pulse",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-sm text-muted-foreground",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin" }),
				"Découverte de ",
				city,
				" en cours..."
			]
		})
	});
	if (error || !profile) return null;
	const fullDescription = [
		profile.neighborhood_type,
		profile.nature_access,
		profile.amenities,
		profile.transport,
		profile.activities
	].filter(Boolean).join("\n");
	const handleUse = () => {
		if (onUseDescription) {
			onUseDescription(fullDescription);
			setUsed(true);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-lg border border-border bg-accent/30 p-5 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-sm font-semibold",
							children: ["Découvrir ", city]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						"aria-expanded": open,
						onClick: () => setOpen((o) => !o),
						className: "text-xs h-11",
						children: open ? "Replier" : "Afficher"
					}),
					open && editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "ghost",
						size: "sm",
						onClick: () => fetchProfile(true),
						className: "text-xs text-muted-foreground h-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-3 w-3 mr-1" }), " Régénérer"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Texte rédigé automatiquement par une intelligence artificielle à partir du nom de la commune, non vérifié par Guardiens."
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: fields.map(({ key, label }) => profile[key] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-medium",
								children: [label, " :"]
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: profile[key]
							})
						]
					}, key) : null)
				}),
				profile.ideal_for && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm italic text-primary font-medium pt-1",
					children: profile.ideal_for
				}),
				editable && onUseDescription && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: handleUse,
						disabled: used,
						className: "text-xs",
						children: used ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3 mr-1" }), " Description utilisée"] }) : "Utiliser cette description"
					})
				})
			] })
		]
	});
};
//#endregion
export { LocationProfileCard as t };
