import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Activity } from "../_libs/lucide-react2.mjs";
import { n as Gauge, t as Utensils } from "../_libs/lucide-react70.mjs";
import { t as Heart } from "../_libs/lucide-react81.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as Shield } from "../_libs/lucide-react141.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Users } from "../_libs/lucide-react161.mjs";
import { t as BreedEditorialLink } from "./BreedEditorialLink-PRcaQTDI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreedProfileCard-CILcsX6m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fields = [
	{
		key: "temperament",
		label: "Caractère",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "exercise_needs",
		label: "Exercice",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "alimentation",
		label: "Alimentation",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "grooming",
		label: "Entretien",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "health_notes",
		label: "Santé",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "stranger_behavior",
		label: "Avec les inconnus",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "compatibility",
		label: "Avec d'autres animaux",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "sitter_tips",
		label: "Conseils gardien",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "difficulty_level",
		label: "Niveau gardien",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-3.5 w-3.5 text-primary" })
	},
	{
		key: "ideal_for",
		label: "Idéal pour",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-3.5 w-3.5 text-primary" })
	}
];
var BreedProfileCard = ({ species, breed, ownerNote, ownerFirstName, onNoteChange, editable = false }) => {
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(false);
	const fetchProfile = async () => {
		if (!breed || breed.trim().length < 2) return;
		setLoading(true);
		setError(false);
		try {
			const { data, error: fnError } = await supabase.functions.invoke("generate-breed-profile", { body: {
				species,
				breed: breed.trim()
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
	}, [species, breed]);
	if (!breed || breed.trim().length < 2) return null;
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 rounded-lg border border-border bg-accent/50 p-4 animate-pulse",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-sm text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin" }), "Génération de la fiche race en cours..."]
		})
	});
	if (error || !profile) return null;
	const breedLabel = breed.trim();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 rounded-lg border border-border bg-accent/30 p-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-4 w-4 text-primary shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
					className: "text-sm font-semibold",
					children: ["Fiche race, ", breedLabel]
				})]
			}),
			editable && onNoteChange && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "text-xs font-medium text-muted-foreground block mb-1",
				children: "Votre nuance personnelle"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value: ownerNote || "",
				onChange: (e) => onNoteChange(e.target.value),
				placeholder: "Ex : Le caractère général dit actif, mais Cosmo est un canapé ambulant",
				className: "w-full text-sm rounded-md border border-input bg-background px-3 py-2 min-h-[60px] resize-none focus:outline-none focus:ring-1 focus:ring-ring",
				maxLength: 500
			})] }),
			!editable && ownerNote && ownerFirstName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-medium",
						children: [
							"Selon ",
							ownerFirstName,
							" :"
						]
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground italic",
						children: ownerNote
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 pt-2 border-t border-border/50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-muted-foreground",
					children: "Suggestion générée automatiquement"
				}), fields.map(({ key, label, icon }) => profile[key] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-sm flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 shrink-0",
						children: icon
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium",
							children: [label, " :"]
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: profile[key]
						})
					] })]
				}, key) : null)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pt-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedEditorialLink, {
					species,
					breed: breedLabel
				})
			})
		]
	});
};
//#endregion
export { BreedProfileCard as t };
