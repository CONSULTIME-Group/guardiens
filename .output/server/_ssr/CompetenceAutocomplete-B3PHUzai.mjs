import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Search } from "../_libs/lucide-react133.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as SKILL_CATEGORIES } from "./categories-D1okexcP.mjs";
import { a as isHomeworkSkill } from "./missionHomework-BoU0SemB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CompetenceAutocomplete-B3PHUzai.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
async function fetchValidatedCompetenceLabels(query = {}) {
	try {
		const { data, error } = await supabase.rpc("list_validated_competences", {
			p_search: query.search ?? void 0,
			p_categorie: query.categorie ?? void 0,
			p_limit: query.limit ?? void 0
		});
		if (error || !Array.isArray(data)) return [];
		return data.map((row) => row.label).filter((label) => typeof label === "string" && label.length > 0);
	} catch {
		return [];
	}
}
var FORBIDDEN_WORDS = [
	"sérieux",
	"ponctuel",
	"disponible",
	"sympathique",
	"sympa",
	"motivé",
	"dynamique",
	"bonne humeur",
	"amour des animaux",
	"passion",
	"gentil"
];
var CompetenceAutocomplete = ({ competences, validatedLabels, activeCategory, onAdd, onRemove, maxItems = 10 }) => {
	const [query, setQuery] = (0, import_react.useState)("");
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const [showDropdown, setShowDropdown] = (0, import_react.useState)(false);
	const [focused, setFocused] = (0, import_react.useState)(false);
	const [validationError, setValidationError] = (0, import_react.useState)("");
	const wrapperRef = (0, import_react.useRef)(null);
	const debounceRef = (0, import_react.useRef)(void 0);
	const atLimit = competences.length >= maxItems;
	const validateInput = (value) => {
		const trimmed = value.trim();
		if (trimmed.length < 10) return "Soyez plus précis : décrivez ce que vous savez faire concrètement (ex: Soins vétérinaires de base).";
		if (!trimmed.includes(" ")) return "Soyez plus précis : décrivez ce que vous savez faire concrètement (ex: Soins vétérinaires de base).";
		const lower = trimmed.toLowerCase();
		for (const word of FORBIDDEN_WORDS) if (lower.includes(word)) return "Cette compétence est trop générale. Décrivez une action concrète que vous savez faire.";
		return "";
	};
	(0, import_react.useEffect)(() => {
		if (query.trim().length > 0) {
			if (!validateInput(query) && validationError) setValidationError("");
		} else setValidationError("");
	}, [query]);
	(0, import_react.useEffect)(() => {
		const handler = (e) => {
			if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setShowDropdown(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);
	const fetchTopSuggestions = (0, import_react.useCallback)(async () => {
		const results = (await fetchValidatedCompetenceLabels({
			limit: 5,
			categorie: activeCategory ? activeCategory === "competences" ? "competences_savoirs" : activeCategory : null
		})).filter((label) => !competences.includes(label)).map((label) => ({
			label,
			source: "validated"
		}));
		setSuggestions(results);
		setShowDropdown(results.length > 0);
	}, [activeCategory, competences]);
	const searchSuggestions = (0, import_react.useCallback)(async (search) => {
		if (search.trim().length < 2) {
			fetchTopSuggestions();
			return;
		}
		const [validatedRes, communityRes] = await Promise.all([fetchValidatedCompetenceLabels({
			search,
			limit: 5
		}), supabase.from("sitter_profiles").select("competences").not("competences", "eq", "{}").limit(50)]);
		const validated = validatedRes.filter((label) => !competences.includes(label)).map((label) => ({
			label,
			source: "validated"
		}));
		const communityLabels = /* @__PURE__ */ new Set();
		(communityRes.data || []).forEach((p) => {
			(p.competences || []).forEach((c) => {
				if (c.toLowerCase().includes(search.toLowerCase()) && !competences.includes(c)) communityLabels.add(c);
			});
		});
		const validatedSet = new Set(validated.map((v) => v.label));
		const community = Array.from(communityLabels).filter((l) => !validatedSet.has(l)).slice(0, 3).map((l) => ({
			label: l,
			source: "community"
		}));
		const results = [...validated, ...community];
		if (results.length === 0 && search.trim().length >= 3) results.push({
			label: search.trim(),
			source: "free"
		});
		setSuggestions(results);
		setShowDropdown(true);
	}, [competences, fetchTopSuggestions]);
	const handleInputChange = (value) => {
		setQuery(value);
		if (debounceRef.current) clearTimeout(debounceRef.current);
		debounceRef.current = setTimeout(() => searchSuggestions(value), 300);
	};
	const handleFocus = () => {
		setFocused(true);
		if (query.trim().length < 2) fetchTopSuggestions();
		else searchSuggestions(query);
	};
	const tryAdd = (label) => {
		if (competences.length >= maxItems) return;
		if (!validatedLabels.includes(label)) {
			const error = validateInput(label);
			if (error) {
				setValidationError(error);
				return;
			}
		}
		setValidationError("");
		onAdd(label);
		setQuery("");
		setSuggestions([]);
		setShowDropdown(false);
	};
	const handleSelect = (suggestion) => {
		if (competences.length >= maxItems) return;
		if (suggestion.source === "free") tryAdd(suggestion.label);
		else {
			setValidationError("");
			onAdd(suggestion.label);
			setQuery("");
			setSuggestions([]);
			setShowDropdown(false);
		}
	};
	const isValidated = (label) => validatedLabels.includes(label);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-muted/40 border border-border rounded-xl p-4 text-sm text-foreground/70 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium text-foreground/90",
						children: "Qu'est-ce qu'une bonne compétence ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Une compétence utile répond à la question : \"Qu'est-ce que vous savez faire concrètement ?\"" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-4 mt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs uppercase tracking-wider text-primary mb-1",
							children: "Exemples valides"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "text-xs space-y-0.5 text-foreground/70",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Soins vétérinaires de base" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Tonte et entretien jardin" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Dressage canin" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Cuisine végétarienne" })
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs uppercase tracking-wider text-destructive mb-1",
							children: "Non acceptés"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "text-xs space-y-0.5 text-foreground/70",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Amour des animaux" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sérieux et ponctuel" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Bonne humeur" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Disponible" })
							]
						})] })]
					})
				]
			}),
			atLimit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Vous avez atteint la limite de 10 compétences."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-2",
					children: "Une compétence plus précise ?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground mt-1",
					children: [
						"Jusqu'à ",
						maxItems,
						" compétences. Tapez la vôtre ou piochez parmi les suggestions ci-dessous."
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: SKILL_CATEGORIES.map((cat) => {
						const remaining = cat.suggestions.filter((s) => !competences.includes(s));
						if (remaining.length === 0) return null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5",
							children: cat.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: remaining.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									if (competences.length >= maxItems) return;
									onAdd(s);
								},
								disabled: competences.length >= maxItems,
								className: "rounded-full border border-border bg-card hover:border-primary/40 hover:bg-primary/5 text-foreground text-xs px-3 py-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed",
								children: ["+ ", s]
							}, s))
						})] }, cat.key);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: wrapperRef,
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: query,
									onChange: (e) => handleInputChange(e.target.value),
									onFocus: handleFocus,
									placeholder: "Ex : Soins chats, cuisine végétarienne, promenade chiens en montagne...",
									maxLength: 40,
									className: "pl-9",
									onKeyDown: (e) => {
										if (e.key === "Enter" && query.trim().length >= 3 && competences.length < maxItems) {
											e.preventDefault();
											if (suggestions.length > 0) handleSelect(suggestions[0]);
											else tryAdd(query.trim());
										}
									}
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								onClick: () => {
									if (suggestions.length > 0) handleSelect(suggestions[0]);
									else if (query.trim().length >= 3) tryAdd(query.trim());
								},
								disabled: query.trim().length < 3 || competences.length >= maxItems,
								className: "shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), "Ajouter"]
							})]
						}),
						validationError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive mt-1",
							children: validationError
						}),
						showDropdown && suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute left-0 right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-md z-10 max-h-48 overflow-y-auto",
							children: suggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleSelect(s),
								className: "flex items-center gap-2 px-3 py-2 hover:bg-muted cursor-pointer text-sm w-full text-left transition-colors",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1 truncate",
										children: s.source === "free" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground italic",
											children: [
												"Ajouter « ",
												s.label,
												" »"
											]
										}) : s.label
									}),
									s.source === "validated" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs shrink-0",
										children: "Validée"
									}),
									s.source === "community" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs shrink-0",
										children: "Utilisée"
									})
								]
							}, `${s.label}-${i}`))
						})
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `text-xs text-right ${atLimit ? "text-destructive" : "text-muted-foreground"}`,
				children: [
					competences.length,
					"/",
					maxItems,
					" compétences"
				]
			}),
			competences.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: competences.map((label) => {
					const validated = isValidated(label);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${validated ? "bg-primary/10 text-primary border-primary/30" : "bg-amber-50 text-amber-700 border-amber-200"}`,
						children: [
							validated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-3 w-3" }),
							label,
							!validated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs",
								children: "· en validation"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onRemove(label),
								className: "ml-1 hover:text-destructive transition-colors",
								"aria-label": `Supprimer ${label}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
							})
						]
					}, label);
				})
			}),
			competences.some(isHomeworkSkill) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground rounded-lg bg-muted/40 px-3 py-2",
				role: "note",
				children: "Aide aux devoirs : chaque séance se déroule en présence d'un parent ou d'un adulte du foyer de l'enfant, qui reste votre interlocuteur (conditions d'utilisation, article 7.4)."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground italic mt-2",
				children: "Les compétences validées apparaissent immédiatement sur votre profil."
			})
		]
	});
};
//#endregion
export { fetchValidatedCompetenceLabels as n, CompetenceAutocomplete as t };
