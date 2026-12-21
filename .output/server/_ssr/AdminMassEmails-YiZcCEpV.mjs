import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Activity } from "../_libs/lucide-react2.mjs";
import { t as Award } from "../_libs/lucide-react9.mjs";
import { n as Bold, t as Link } from "../_libs/lucide-react16.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Clock } from "../_libs/lucide-react46.mjs";
import { t as Copy } from "../_libs/lucide-react50.mjs";
import { t as Eye } from "../_libs/lucide-react63.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MailCheck } from "../_libs/lucide-react103.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as Moon } from "../_libs/lucide-react117.mjs";
import { t as Send } from "../_libs/lucide-react134.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as User } from "../_libs/lucide-react160.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as fr } from "../_libs/date-fns4.mjs";
import { t as format } from "../_libs/date-fns6.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { D as segmentLabel } from "./labels-C8lv1-8x.mjs";
import { t as fetchAllRows } from "./fetchAllRows-DXLshja5.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C6V9g5Np.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { i as AccordionTrigger, n as AccordionContent, r as AccordionItem, t as Accordion } from "./accordion-CgKXgs2i.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { c as deferredSentByCampaign, d as massOutcome, s as countsByCampaign, t as MASS_OUTCOME_LABELS } from "./trueCounts-CWmJCYZU.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as Checkbox } from "./checkbox-DLkrQXTn.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as Slider } from "./slider-D4k-d2bf.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-DqJbfafE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminMassEmails-YiZcCEpV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot A8 « Envois sûrs » : règles pures de la page Envois groupés.
* Miroir serveur : supabase/functions/_shared/mass-email-dedupe.ts.
*/
/** Marqueurs de texte interne : un corps qui en contient un ne part jamais. */
var INTERNAL_TEXT_MARKERS = [
	"Gabarit dédié",
	"owner-noel-2026",
	"TODO",
	"{{"
];
function findInternalText(body) {
	const text = body ?? "";
	return INTERNAL_TEXT_MARKERS.filter((m) => text.includes(m));
}
/**
* Le corps n'est rendu au destinataire que pour un email libre. Avec un gabarit
* (template_name), le serveur rend le gabarit et le corps reste une note interne.
*/
function internalTextBlocking(body, templateName) {
	if (templateName) return [];
	return findInternalText(body);
}
/** Préréglages périmés : visibles sous « Archivés », jamais sélectionnables pour un envoi. */
var ARCHIVED_PRESET_KEYS = /* @__PURE__ */ new Set(["oser"]);
/** Récapitulatif en clair des exclusions actives, avant confirmation. */
function exclusionRecap(c) {
	const out = [];
	if (typeof c.received === "number") out.push(`${c.received} déjà reçu, exclus`);
	if (typeof c.holdout === "number") out.push(`${c.holdout} du groupe témoin, exclus`);
	if (typeof c.pressure === "number") out.push(`${c.pressure} avec 3 emails ou plus en 7 jours, exclus`);
	if (typeof c.answered === "number") out.push(`${c.answered} ayant déjà répondu, exclus`);
	out.push(typeof c.admins === "number" ? `${c.admins} admins, toujours exclus` : "Admins, toujours exclus");
	return out;
}
var DORMANT_PRESETS = [
	{
		key: "profil_incomplet",
		label: "Profils incomplets",
		description: "Profil rempli à moins de 30% (à relancer en priorité)",
		segment: "tous",
		filters: { profile_completion_max: 30 }
	},
	{
		key: "inactifs_30j",
		label: "Inactifs 30j",
		description: "N'ont pas ouvert l'app depuis 30 jours",
		segment: "tous",
		filters: { no_signin_since_days: 30 }
	},
	{
		key: "gardiens_jamais_postule",
		label: "Gardiens silencieux",
		description: "Inscrits comme gardiens mais n'ont jamais postulé",
		segment: "gardiens",
		filters: { no_application_ever: true }
	},
	{
		key: "proprios_sans_annonce",
		label: "Proprios sans annonce",
		description: "Inscrits comme proprios mais n'ont jamais publié de garde",
		segment: "proprios",
		filters: { no_sit_published_ever: true }
	},
	{
		key: "jamais_engage",
		label: "Jamais engagés",
		description: "N'ont jamais initié ni reçu de conversation",
		segment: "tous",
		filters: { no_conversation_ever: true }
	},
	{
		key: "fondateurs_dormants",
		label: "Fondateurs dormants",
		description: "Fondateurs sans aucune garde réalisée",
		segment: "fondateurs",
		filters: { has_completed_sits: "no" }
	},
	{
		key: "premier_coup_de_main",
		label: "Jamais posté de coup de main",
		description: "Toute la base, sauf ceux qui ont déjà publié un coup de main (respecte opt-out product)",
		segment: "tous",
		filters: {
			no_mission_ever: true,
			respect_product_optout: true
		}
	}
];
var SEGMENT_OPTIONS = [
	{
		value: "tous",
		label: "Tous les inscrits",
		description: "Tous rôles confondus"
	},
	{
		value: "gardiens",
		label: "Gardiens",
		description: "Rôle gardien ou les deux"
	},
	{
		value: "proprios",
		label: "Proprios",
		description: "Rôle proprio ou les deux"
	},
	{
		value: "fondateurs",
		label: "Fondateurs",
		description: "Membres fondateurs uniquement"
	}
];
var SEGMENT_LABELS = {
	tous: "Tous",
	gardiens: "Gardiens",
	proprios: "Proprios",
	fondateurs: "Fondateurs"
};
/** Compte le nombre de filtres actifs (autres que segment), pour affichage UI. */
function countActiveFilters(f) {
	let n = 0;
	if (f.postal_prefix) n++;
	if (f.city) n++;
	if (f.abonnes_actifs) n++;
	if (f.id_verifiee) n++;
	if (f.onboarding_complete) n++;
	if (f.profile_completion_min) n++;
	if (f.profile_completion_max !== void 0 && f.profile_completion_max < 100) n++;
	if (f.has_completed_sits && f.has_completed_sits !== "any") n++;
	if (f.inscrits_depuis_jours) n++;
	if (f.inscrits_avant_jours) n++;
	if (f.fondateur_only) n++;
	if (f.min_completed_sits) n++;
	if (f.no_signin_since_days) n++;
	if (f.no_application_ever) n++;
	if (f.no_sit_published_ever) n++;
	if (f.no_conversation_ever) n++;
	if (f.no_mission_ever) n++;
	if (f.respect_product_optout) n++;
	if (f.exclude_user_ids && f.exclude_user_ids.length > 0) n++;
	if (f.comptes_actifs) n++;
	if (f.available_for_help) n++;
	if (f.helps_with_empty) n++;
	if (f.exclude_admins) n++;
	if (f.min_helps_with_profiles) n++;
	return n;
}
var MassEmailFiltersPanel = ({ segment, setSegment, filters, setFilters, onTargetingPreset }) => {
	const update = (patch) => setFilters({
		...filters,
		...patch
	});
	const activeCount = countActiveFilters(filters);
	const applyPreset = (preset) => {
		setSegment(preset.segment);
		setFilters(preset.filters);
		onTargetingPreset?.();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-primary/30 bg-primary/5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "text-base flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "h-4 w-4 text-primary" }), "Préréglages : réveiller les dormants"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "flex flex-wrap gap-2",
					children: DORMANT_PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: () => applyPreset(preset),
						className: "h-auto py-1.5 px-3 flex flex-col items-start gap-0.5 text-left",
						title: preset.description,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-medium",
							children: preset.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-muted-foreground font-normal leading-tight",
							children: preset.description
						})]
					}, preset.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Segment principal"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
				value: segment,
				onValueChange: (v) => setSegment(v),
				className: "grid grid-cols-2 gap-2",
				children: SEGMENT_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: `seg-${opt.value}`,
					className: "flex items-start gap-2 p-3 rounded-lg border border-border cursor-pointer hover:bg-accent/50 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
						value: opt.value,
						id: `seg-${opt.value}`,
						className: "mt-0.5"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-medium",
						children: opt.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: opt.description
					})] })]
				}, opt.value))
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Filtres avancés"
					}), activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium",
						children: [
							activeCount,
							" actif",
							activeCount > 1 ? "s" : ""
						]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "pt-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Accordion, {
					type: "multiple",
					className: "space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "geo",
							className: "border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "hover:no-underline py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4 text-muted-foreground" }), "Géographie"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionContent, {
								className: "space-y-3 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "postal",
											className: "text-xs",
											children: "Code postal / département"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "postal",
											placeholder: "Ex : 69 (Rhône) ou 75001 (Paris 1er)",
											value: filters.postal_prefix || "",
											onChange: (e) => update({ postal_prefix: e.target.value.replace(/\D/g, "").slice(0, 5) || void 0 }),
											className: "h-9"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-muted-foreground",
											children: "Préfixe : 2 chiffres = département, 5 chiffres = code postal exact"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "city",
										className: "text-xs",
										children: "Ville"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "city",
										placeholder: "Ex : Lyon",
										value: filters.city || "",
										onChange: (e) => update({ city: e.target.value || void 0 }),
										className: "h-9"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "activity",
							className: "border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "hover:no-underline py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4 text-muted-foreground" }), "Activité"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionContent, {
								className: "space-y-3 pt-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "abonnes",
										label: "Abonnés actifs uniquement",
										checked: !!filters.abonnes_actifs,
										onChange: (c) => update({ abonnes_actifs: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "verified",
										label: "Identité vérifiée uniquement",
										checked: !!filters.id_verifiee,
										onChange: (c) => update({ id_verifiee: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "onboarding",
										label: "Onboarding complété",
										checked: !!filters.onboarding_complete,
										onChange: (c) => update({ onboarding_complete: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-between",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
												className: "text-xs",
												children: [
													"Complétion du profil ≥ ",
													filters.profile_completion_min || 0,
													"%"
												]
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
											value: [filters.profile_completion_min || 0],
											onValueChange: ([v]) => update({ profile_completion_min: v || void 0 }),
											min: 0,
											max: 100,
											step: 10
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
													className: "text-xs",
													children: [
														"Complétion du profil ≤ ",
														filters.profile_completion_max ?? 100,
														"%",
														filters.profile_completion_max !== void 0 && filters.profile_completion_max < 100 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "ml-2 text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary",
															children: "actif"
														})
													]
												}), filters.profile_completion_max !== void 0 && filters.profile_completion_max < 100 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => update({ profile_completion_max: void 0 }),
													className: "text-[11px] text-muted-foreground hover:text-foreground underline",
													children: "Réinitialiser"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
												value: [filters.profile_completion_max ?? 100],
												onValueChange: ([v]) => update({ profile_completion_max: v < 100 ? v : void 0 }),
												min: 0,
												max: 100,
												step: 5
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-muted-foreground",
												children: "Cibler les profils peu remplis (ex : ≤ 60% pour relancer ceux qui ont commencé sans finir)"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											className: "text-xs",
											children: "A déjà effectué une garde"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: filters.has_completed_sits || "any",
											onValueChange: (v) => update({ has_completed_sits: v }),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												className: "h-9",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "any",
													children: "Peu importe"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "yes",
													children: "Oui, au moins 1 garde"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "no",
													children: "Non, jamais de garde"
												})
											] })]
										})]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "lifecycle",
							className: "border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "hover:no-underline py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 text-muted-foreground" }), "Ancienneté"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionContent, {
								className: "space-y-3 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "depuis",
										className: "text-xs",
										children: "Inscrits depuis moins de … jours"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "depuis",
										type: "number",
										min: 1,
										max: 365,
										placeholder: "Ex : 7 (nouveaux)",
										value: filters.inscrits_depuis_jours || "",
										onChange: (e) => update({ inscrits_depuis_jours: e.target.value ? Number(e.target.value) : void 0 }),
										className: "h-9"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "avant",
										className: "text-xs",
										children: "Inscrits depuis plus de … jours"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "avant",
										type: "number",
										min: 1,
										max: 3650,
										placeholder: "Ex : 30 (anciens)",
										value: filters.inscrits_avant_jours || "",
										onChange: (e) => update({ inscrits_avant_jours: e.target.value ? Number(e.target.value) : void 0 }),
										className: "h-9"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "reputation",
							className: "border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "hover:no-underline py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "h-4 w-4 text-muted-foreground" }), "Réputation"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionContent, {
								className: "space-y-3 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
									id: "founder",
									label: "Fondateurs uniquement",
									checked: !!filters.fondateur_only,
									onChange: (c) => update({ fondateur_only: c })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "min-sits",
										className: "text-xs",
										children: "Nombre de gardes terminées ≥"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "min-sits",
										type: "number",
										min: 1,
										max: 100,
										placeholder: "Ex : 3 (gardiens expérimentés)",
										value: filters.min_completed_sits || "",
										onChange: (e) => update({ min_completed_sits: e.target.value ? Number(e.target.value) : void 0 }),
										className: "h-9"
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "dormants",
							className: "border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "hover:no-underline py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 text-sm font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-4 w-4 text-muted-foreground" }), "Dormants / inactifs"]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionContent, {
								className: "space-y-3 pt-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "no-signin",
												className: "text-xs",
												children: "Pas connectés depuis plus de … jours"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "no-signin",
												type: "number",
												min: 1,
												max: 365,
												placeholder: "Ex : 30 (inactifs 1 mois)",
												value: filters.no_signin_since_days || "",
												onChange: (e) => update({ no_signin_since_days: e.target.value ? Number(e.target.value) : void 0 }),
												className: "h-9"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-muted-foreground",
												children: "Inclut ceux qui ne se sont jamais connectés"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "no-app",
										label: "Gardiens n'ayant jamais postulé",
										checked: !!filters.no_application_ever,
										onChange: (c) => update({ no_application_ever: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "no-sit",
										label: "Proprios n'ayant jamais publié d'annonce",
										checked: !!filters.no_sit_published_ever,
										onChange: (c) => update({ no_sit_published_ever: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "no-conv",
										label: "Aucune conversation initiée ou reçue",
										checked: !!filters.no_conversation_ever,
										onChange: (c) => update({ no_conversation_ever: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "no-mission",
										label: "N'a jamais publié de coup de main",
										checked: !!filters.no_mission_ever,
										onChange: (c) => update({ no_mission_ever: c })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxRow, {
										id: "respect-optout",
										label: "Respecter l'opt-out « Conseils & accompagnement » (recommandé)",
										checked: !!filters.respect_product_optout,
										onChange: (c) => update({ respect_product_optout: c })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
							value: "exclusions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionTrigger, {
								className: "text-sm",
								children: "Exclusions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
								className: "space-y-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "exclude-ids",
										className: "text-xs",
										children: "Exclure des user IDs (un par ligne ou séparés par virgule)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										id: "exclude-ids",
										className: "mt-1 w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm font-mono",
										placeholder: "a39281eb-86ef-4d98-8733-082d243df3f5",
										value: (filters.exclude_user_ids || []).join("\n"),
										onChange: (e) => {
											const ids = e.target.value.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
											update({ exclude_user_ids: ids.length ? ids : void 0 });
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: "Pratique pour exclure le propriétaire d'une annonce mise en avant."
									})
								] })
							})]
						})
					]
				})
			})] })
		]
	});
};
var CheckboxRow = ({ id, label, checked, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "flex items-center space-x-2",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
		id,
		checked,
		onCheckedChange: (c) => onChange(!!c)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: id,
		className: "text-sm cursor-pointer leading-tight",
		children: label
	})]
});
var templatePreviewNotice = (name) => `Cet envoi utilise le gabarit ${name}. Le bouton de test vous l'envoie tel qu'il partira.`;
var SPAM_TRIGGERS = [
	"gratuit",
	"urgent",
	"gagnez",
	"cliquez ici",
	"promo",
	"offre limitée",
	"100%",
	"argent facile",
	"félicitations"
];
var STATUS_META = {
	pending: {
		label: "En attente",
		variant: "outline"
	},
	enqueuing: {
		label: "Mise en file",
		variant: "secondary"
	},
	sending: {
		label: "En cours",
		variant: "secondary",
		className: "bg-info-soft text-info-foreground border-transparent"
	},
	paused: {
		label: "En pause",
		variant: "outline",
		className: "bg-warning-soft text-warning-foreground border-transparent"
	},
	done: {
		label: "Terminé",
		variant: "default"
	},
	sent: {
		label: "Envoyé",
		variant: "default"
	},
	error: {
		label: "Erreur",
		variant: "destructive"
	},
	cancelled: {
		label: "Annulée",
		variant: "outline",
		className: "bg-muted text-muted-foreground border-transparent line-through"
	}
};
var CANCELLABLE_STATUSES = /* @__PURE__ */ new Set([
	"sending",
	"paused",
	"enqueuing"
]);
/** Lot ADM9 : motif lisible d'un envoi terminé sans envoi direct. */
var OUTCOME_META = {
	sent: STATUS_META.done,
	sent_later: {
		label: MASS_OUTCOME_LABELS.sent_later,
		variant: "default"
	},
	cancelled: {
		label: MASS_OUTCOME_LABELS.cancelled,
		variant: "outline",
		className: "bg-muted text-muted-foreground border-transparent"
	}
};
var CAMPAIGN_PRESETS = [
	{
		key: "lancement_les_cles",
		label: "Annonce du centre de récompenses (13/12/2026)",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			template_name: "lancement-les-cles"
		},
		subject: "Vos gestes ont maintenant leurs clés",
		body: "Gabarit dédié lancement-les-cles : titre au prénom, trois repères (grade, gestes de la semaine, collection), partie personnelle par le grade et les points de chaque destinataire, bouton vers la visite d'Alma.",
		ctaEnabled: true,
		ctaLabel: "Faire la visite de mon centre de récompenses",
		ctaUrl: "https://guardiens.fr/recompenses?visite=1&utm_source=email&utm_medium=email&utm_campaign=lancement_les_cles&utm_content=visite",
		utmEnabled: false,
		utmCampaign: "lancement_les_cles",
		utmContent: "visite"
	},
	{
		key: "cgu_v10_preavis",
		label: "Préavis CGU v10, sorties (14/11/2026)",
		segment: "tous",
		filters: { comptes_actifs: true },
		subject: "Les sorties arrivent dans nos conditions",
		body: `Bonjour,

Depuis quelques jours, Guardiens permet de proposer des sorties : une belote à quatre, une randonnée, une balade avec les chiens, un atelier. Nos Conditions Générales d'Utilisation accueillent maintenant ces moments partagés, dans une version 10 qui entre en vigueur le <strong>14 décembre 2026</strong>.

Ce qui change, en bref :
<ul>
<li><strong>Un nouvel article 7 bis, Sorties</strong> : l'organisateur fixe le jour, le lieu et le nombre de places, chacun s'inscrit librement et peut libérer sa place à tout moment.</li>
<li><strong>L'argent reste simple</strong> : une sortie est gratuite par défaut, une participation aux frais réels peut être indiquée, et personne ne gagne d'argent à organiser.</li>
<li><strong>Quelques activités restent hors des sorties</strong> : celles qui demandent un encadrement professionnel (plongée, escalade, haute montagne), la garde d'enfants et la vente.</li>
<li><strong>Chacun reste responsable de soi</strong> : une responsabilité civile à jour, et une garantie des accidents de la vie pour les activités sportives.</li>
</ul>

Le reste de nos conditions est inchangé. Vous pouvez lire la version 10 dès maintenant : <a href="https://guardiens.fr/cgu?version=10" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGU, version 10</a>. Lors de votre première connexion à partir du 14 décembre, une case à cocher vous permettra de l'accepter.

Guardiens est gratuit. Si ces conditions vous conviennent moins, vous pouvez fermer votre compte à tout moment depuis vos paramètres, gratuitement. Une question ? Écrivez-nous à contact@guardiens.fr.

À bientôt sur Guardiens,

Elisa et Jérémie`,
		ctaEnabled: true,
		ctaLabel: "Lire les nouvelles conditions",
		ctaUrl: "https://guardiens.fr/cgu?version=10",
		utmEnabled: false,
		utmCampaign: "cgu-v10-preavis",
		utmContent: "cta"
	},
	{
		key: "cgu_v9_preavis",
		label: "Préavis CGU v9 (16/10/2026)",
		segment: "tous",
		filters: { comptes_actifs: true },
		subject: "Nos conditions évoluent le 16 novembre",
		body: `Bonjour,

Guardiens grandit, et nos conditions d'utilisation grandissent avec lui. Nous avons réécrit nos Conditions Générales d'Utilisation (version 9) et nos Conditions Générales de Services (version 3) pour qu'elles décrivent exactement ce que fait Guardiens aujourd'hui. Elles entrent en vigueur le <strong>16 novembre 2026</strong>.

Ce qui change, en bref :
<ul>
<li><strong>Le rôle de chacun est écrit clairement.</strong> Guardiens met à votre disposition des outils (annonces, messagerie, avis, vérification d'identité facultative) ; les gardes et les coups de main sont des accords entre membres, qui les organisent librement.</li>
<li><strong>Les règles pratiques d'une garde sont précisées</strong> : ce qu'on se dit avant de partir, les animaux, les urgences vétérinaires, l'assurance de chacun, le remboursement de frais avancés sur justificatif.</li>
<li><strong>L'entraide a ses repères</strong> : jeux, jardin, courses, trajets, aide aux devoirs en présence d'un parent ; la garde d'enfants reste en dehors de l'entraide.</li>
<li><strong>Toute évolution importante du service vous est annoncée 30 jours à l'avance.</strong></li>
</ul>

Vous pouvez lire les deux textes dès maintenant : <a href="https://guardiens.fr/cgu?version=9" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGU, version 9</a> et <a href="https://guardiens.fr/cgs?version=3" style="color:#2C6E49;font-weight:600;text-decoration:underline">les CGS, version 3</a>. Lors de votre première connexion à partir du 16 novembre, une case à cocher vous permettra de les accepter.

Guardiens est gratuit. Si ces nouvelles conditions vous conviennent moins, vous pouvez fermer votre compte à tout moment depuis vos paramètres, gratuitement. Une question ? Répondez simplement à cet email, ou écrivez à contact@guardiens.fr.

Merci de faire vivre Guardiens avec nous,

Elisa et Jérémie`,
		ctaEnabled: true,
		ctaLabel: "Lire les nouvelles conditions",
		ctaUrl: "https://guardiens.fr/cgu?version=9",
		utmEnabled: false,
		utmCampaign: "cgu-v9-preavis",
		utmContent: "cta"
	},
	{
		key: "oser",
		label: "Oser demander",
		segment: "tous",
		filters: {},
		subject: "Et si vous osiez demander, vous aussi ?",
		body: `Bonjour,

Vous connaissez ce moment : un rendez-vous qui tombe mal, un week-end qui s'annonce, et personne pour passer nourrir le chat ou sortir le chien. On encaisse, on s'organise seul, on n'ose pas déranger.

Pourtant, autour de vous, il y a des gens prêts à donner un coup de main, gratuitement, simplement, parce que ça leur fait plaisir.

À Hyères, <strong>Annie</strong> vient de proposer de partager son savoir avec qui en aurait besoin. Et autour d'elle, on voit aussi passer une <strong>séance de Reiki</strong> à échanger contre un service, des <strong>cours de pain maison</strong>, un <strong>coup de main pour un déménagement</strong>, un <strong>café & écoute</strong> partagé un dimanche, ou encore quelques heures pour <strong>arroser les plantes</strong> ou <strong>réceptionner un colis</strong>.

C'est ça, l'entraide chez Guardiens : des gens du coin, des animaux à choyer, des petits services qui font une vraie différence. Pas d'argent, pas d'agence, pas de pression.

La seule chose qui manque encore ? <strong>Votre demande à vous.</strong>

Trois minutes suffisent pour la publier. Et très souvent, c'est la première réponse reçue qui change tout, qui prouve qu'on n'est pas seul, que ça marche, qu'on peut compter sur les autres.

Pour comprendre comment ça fonctionne concrètement, <a href="https://guardiens.fr/actualites/petites-missions-entraide-guardiens?utm_source=mass_email&utm_campaign=oser-2026-05&utm_content=article" style="color:#2C6E49;font-weight:600;text-decoration:underline">lisez notre article dédié à l'Entraide</a>.

Et si c'était aujourd'hui ?

À très vite,
L'équipe Guardiens.`,
		ctaEnabled: true,
		ctaLabel: "Publier dans l'Entraide",
		ctaUrl: "https://guardiens.fr/petites-missions/creer?type=besoin",
		utmEnabled: true,
		utmCampaign: "oser-2026-05",
		utmContent: "cta"
	},
	{
		key: "entraide",
		label: "Entraide, espace conseil",
		segment: "tous",
		filters: { respect_product_optout: true },
		subject: "L'entraide entre gardiens, c'est ici et c'est gratuit",
		body: `Bonjour,

Vous avez une question sur l'éducation de votre animal ? Un doute sur une santé passagère ? Besoin d'un conseil pour un voyage, un déménagement, ou simplement un coup de main pour un arrosage de plantes ?

L'espace Conseil et coup de main est fait pour cela.

Ce n'est pas réservé aux experts : c'est la communauté qui répond, et parfois des professionnels du monde animal aussi. Parmi les personnes inscrites, il y a déjà des soigneurs, des éducateurs, des comportementalistes et d'autres passionnés qui partagent leur expérience librement.

Et ce n'est qu'un début. Petit à petit, nous allons intégrer davantage de professionnels : toiletteurs, vétérinaires, soigneurs, éducateurs, comportementalistes. Ils pourront répondre aux questions de la communauté et vous pourrez aussi les contacter directement via leur espace professionnel.

L'essentiel reste le même : poser une question, échanger, recevoir de l'aide. C'est simple, c'est humain, et c'est gratuit.

Cet espace est gratuit. Il le restera toujours. C'est l'essence même du site : l'entraide et le réseau entre gens qui aiment les animaux.

N'hésitez pas : une question est souvent le début d'une belle rencontre.

À très vite,
L'équipe Guardiens`,
		ctaEnabled: true,
		ctaLabel: "Poser ma question",
		ctaUrl: "https://guardiens.fr/petites-missions/creer?type=besoin",
		utmEnabled: true,
		utmCampaign: "entraide-gratuite-2025-07",
		utmContent: "cta"
	},
	{
		key: "entraide_ligne",
		label: "Entraide A, écrire sa ligne",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			available_for_help: true,
			helps_with_empty: true,
			exclude_admins: true,
			respect_product_optout: true,
			template_name: "entraide-ligne-helps-with"
		},
		subject: "Et si la technologie servait à se rencontrer ?",
		body: `Bonjour {prénom},

Une journée devant un ordinateur, une pause sur le téléphone, une soirée sur les réseaux. Nous avons mille façons de communiquer, et si peu d'occasions de nous rencontrer vraiment.

Alors nous nous sommes posé une question : et si la technologie servait justement à l'inverse ? À découvrir qu'à quelques kilomètres de chez soi, quelqu'un a besoin d'un petit coup de main.

Vous avez coché « je veux bien donner un coup de main » sur Guardiens. Il reste une ligne à écrire : ce que vous aimez faire pour les gens du coin.

Cueillir les pommes d'une dame pour qui l'échelle est devenue compliquée. Aider quelqu'un de votre rue à remplir un dossier en ligne. Changer une ampoule au plafond. Ramasser des noix avant la pluie. Pour l'un, c'est un vrai besoin. Pour l'autre, c'est une heure, et souvent un bon moment.

Votre ligne apparaît avec votre prénom et votre ville sur la page Entraide. Quand quelqu'un près de chez vous cherche de l'aide, il vous voit et peut vous écrire.

Se sentir utile, échanger quelques mots, rencontrer quelqu'un : c'est aussi une façon de se faire du bien.

À très vite,
Elisa et Jérémie`,
		ctaEnabled: true,
		ctaLabel: "J'écris ma ligne",
		ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne",
		utmEnabled: false,
		utmCampaign: "entraide_ligne",
		utmContent: "cta"
	},
	{
		key: "entraide_ligne_relance",
		label: "Entraide A bis, relance de la ligne",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			available_for_help: true,
			helps_with_empty: true,
			exclude_admins: true,
			respect_product_optout: true,
			received_mass_email_id: "2d1c2c80-462d-4edb-9d2b-9c2b525a8d89",
			prioritize_opened: true,
			template_name: "entraide-ligne-relance"
		},
		subject: "Rendre service fait du bien. À vous aussi.",
		body: "Une partie de cartes, un panier de légumes, un trajet en voiture : pour quelqu'un près de chez vous, c'est un vrai coup de main. Pour vous, c'est souvent un bon moment. Dites en une phrase ce que vous aimez faire. Les gens du coin vous trouveront.",
		ctaEnabled: true,
		ctaLabel: "J'écris ma ligne",
		ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne_relance",
		utmEnabled: false,
		utmCampaign: "entraide_ligne_relance",
		utmContent: "cta"
	},
	{
		key: "entraide_ligne_nouveaux",
		label: "Entraide A ter, nouveaux disponibles sans phrase",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			available_for_help: true,
			helps_with_empty: true,
			exclude_admins: true,
			respect_product_optout: true,
			template_name: "entraide-ligne-relance"
		},
		subject: "Rendre service fait du bien. À vous aussi.",
		body: "Une partie de cartes, un panier de légumes, un trajet en voiture : pour quelqu'un près de chez vous, c'est un vrai coup de main. Pour vous, c'est souvent un bon moment. Dites en une phrase ce que vous aimez faire. Les gens du coin vous trouveront.",
		ctaEnabled: true,
		ctaLabel: "J'écris ma ligne",
		ctaUrl: "https://guardiens.fr/ma-ligne?utm_source=email&utm_medium=email&utm_campaign=entraide_ligne_nouveaux",
		utmEnabled: false,
		utmCampaign: "entraide_ligne_nouveaux",
		utmContent: "cta"
	},
	{
		key: "owner_noel_2026",
		label: "Propriétaires, Noël 2026",
		segment: "proprios",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			never_published_sit: true,
			exclude_founder_followup: true,
			prioritize_recent_openers: true,
			noel_v2_split: true,
			template_name: "owner-noel-2026"
		},
		subject: "Pour Noël, votre maison entre de bonnes mains",
		body: "Gabarit dédié owner-noel-2026, étape J+7 de la séquence propriétaire : mode répondant pour ceux qui ont répondu Noël ou cet hiver, variantes A ou B avec les cinq boutons de période pour les autres, calculés pour chaque destinataire au lancement.",
		ctaEnabled: true,
		ctaLabel: "Je prépare ma garde de Noël",
		ctaUrl: "https://guardiens.fr/sits/create?utm_source=email&utm_medium=email&utm_campaign=owner_noel_2026",
		utmEnabled: false,
		utmCampaign: "owner_noel_2026",
		utmContent: "cta"
	},
	{
		key: "owner_noel_v3",
		label: "Propriétaires, Noël v3 (un email, un geste)",
		segment: "proprios",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			never_published_sit: true,
			exclude_founder_followup: true,
			prioritize_recent_openers: true,
			noel_v3: true,
			template_name: "owner-noel-v3"
		},
		subject: "Votre annonce de Noël",
		body: "Gabarit dédié owner-noel-v3 : trois variantes choisies pour chaque destinataire au lancement (annonce prête, il manque la photo, trois questions), lien à jeton vers /annonce-noel, gardiens à proximité, témoin de 10 % exclu.",
		ctaEnabled: true,
		ctaLabel: "Voir mon annonce",
		ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=owner_noel_v3",
		utmEnabled: false,
		utmCampaign: "owner_noel_v3",
		utmContent: "cta"
	},
	{
		key: "owner_noel_v3_relance",
		label: "Propriétaires, Noël v3, relance J+3",
		segment: "proprios",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			never_published_sit: true,
			exclude_founder_followup: true,
			noel_v3: true,
			template_name: "owner-noel-v3-relance"
		},
		subject: "Votre annonce de Noël vous attend",
		body: "Gabarit dédié owner-noel-v3-relance : même contenu que l'email de Noël v3, variante recalculée au lancement, nouvel objet, envoyé aux ouvreurs sans clic de la dernière campagne owner-noel-v3.",
		ctaEnabled: true,
		ctaLabel: "Voir mon annonce",
		ctaUrl: "https://guardiens.fr/dashboard?utm_source=email&utm_medium=email&utm_campaign=owner_noel_v3_relance",
		utmEnabled: false,
		utmCampaign: "owner_noel_v3_relance",
		utmContent: "cta"
	},
	{
		key: "owner_departure_question",
		label: "Propriétaires, question de départ",
		segment: "proprios",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			never_published_sit: true,
			exclude_founder_followup: true,
			prioritize_recent_openers: true,
			exclude_owner_v2_holdout: true,
			exclude_departure_answered: true,
			template_name: "owner-departure-question"
		},
		subject: "Vous partez quand, cette année ?",
		body: "Gabarit dédié owner-departure-question : cinq boutons à jeton personnel vers /ma-periode, créés pour chaque destinataire au lancement.",
		ctaEnabled: true,
		ctaLabel: "Pour Noël",
		ctaUrl: "https://guardiens.fr/ma-periode?utm_source=email&utm_medium=email&utm_campaign=owner_departure_question",
		utmEnabled: false,
		utmCampaign: "owner_departure_question",
		utmContent: "cta"
	},
	{
		key: "owner_departure_question_past",
		label: "Anciens publiants, question de départ",
		segment: "proprios",
		filters: {
			comptes_actifs: true,
			exclude_suspended: true,
			exclude_admins: true,
			respect_product_optout: true,
			past_published_no_upcoming: true,
			exclude_founder_followup: true,
			prioritize_recent_openers: true,
			exclude_owner_v2_holdout: true,
			exclude_departure_answered: true,
			template_name: "owner-departure-question"
		},
		subject: "Vous partez quand, cette année ?",
		body: "Gabarit dédié owner-departure-question : cinq boutons à jeton personnel vers /ma-periode, créés pour chaque destinataire au lancement.",
		ctaEnabled: true,
		ctaLabel: "Pour Noël",
		ctaUrl: "https://guardiens.fr/ma-periode?utm_source=email&utm_medium=email&utm_campaign=owner_departure_question",
		utmEnabled: false,
		utmCampaign: "owner_departure_question",
		utmContent: "cta"
	},
	{
		key: "entraide_demander",
		label: "Entraide B, demander un coup de main",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			exclude_admins: true,
			respect_product_optout: true,
			min_helps_with_profiles: 100,
			template_name: "entraide-demander-coup-de-main"
		},
		subject: "Les pommes du jardin d'à côté, et d'autres petits coups de main",
		body: `Bonjour {prénom},

Près de chez vous, il se passe des choses toutes simples.

<strong>Un pommier qui déborde.</strong> Chaque automne, les branches ploient sous les fruits. Monter à l'échelle devient compliqué à 80 ans. Une heure à deux, un panier chacun, et souvent une tarte au bout.

<strong>Un potager à préparer.</strong> Des années à bêcher son jardin, et un dos qui demande un peu d'aide ce printemps. Une matinée ensemble, et tous ses conseils sur les tomates en prime.

<strong>Un dossier en ligne.</strong> Un formulaire pour la retraite, une démarche sur internet. Pour l'un, une montagne. Pour l'autre, vingt minutes autour d'un café.

<strong>Une ampoule au plafond.</strong> Quelqu'un qui préfère garder les pieds au sol, et quelqu'un qui a un escabeau.

<strong>Un colis lourd au troisième étage</strong>, un chat à nourrir un soir de retard, des noix à ramasser avant la pluie.

Des choses qui, pour l'un, sont un vrai besoin, et qui, pour l'autre, coûtent très peu. Et qui, souvent, finissent par une vraie rencontre.

Vous avez un besoin de ce genre ? Décrivez-le en une phrase, avec une date. Les dix personnes disponibles les plus proches le reçoivent. Chaque « Je peux » arrive sur votre tableau de bord : vous choisissez, et la conversation s'ouvre.

Et si quelqu'un autour de vous en a besoin, un parent, une personne âgée de votre rue, vous pouvez publier pour elle, à son adresse, et faire le lien.

En retour : un merci, un café, ou un coup de main quand ce sera votre tour.

La technologie, pour une fois, au service de la rencontre.

Elisa et Jérémie`,
		ctaEnabled: true,
		ctaLabel: "Demander un coup de main",
		ctaUrl: "https://guardiens.fr/petites-missions/creer?utm_source=email&utm_medium=email&utm_campaign=entraide_demander",
		utmEnabled: false,
		utmCampaign: "entraide_demander",
		utmContent: "cta"
	},
	{
		key: "lettre_membres_novembre",
		label: "Lettre des fondateurs, novembre 2026 (tous les membres)",
		segment: "tous",
		filters: {
			comptes_actifs: true,
			exclude_admins: true,
			respect_product_optout: true,
			exclude_user_ids: [
				"9bbc6d29-c043-425a-bd42-603efa852885",
				"36a22855-a0ff-42a8-bde7-5a04edb8efd8",
				"b2cf2934-06b5-472c-8250-f3d2c82b4c0f",
				"ac72bdac-e259-42e0-b898-ed4cb3dc5a7d",
				"ed788985-8797-4a8e-9db4-b0094d377c4c",
				"c4c8db65-61c5-4302-9072-4157da4881fd",
				"67b0fcff-90fe-419c-972a-45eeb4243c5f",
				"b05df2e7-a893-4800-8148-873a28f8f80e",
				"812ccfc8-fae6-46f6-b8e5-8425ea206b80",
				"4bf98df8-56c4-4ad8-87a9-3cd7ad96be2e",
				"8b8783a7-9f64-4171-8741-4b4451b713b1",
				"bc7113e3-e31d-46f7-b7d7-f9f7fc66d75c",
				"f6ef7c0a-f011-4c83-b940-a5e3b3d2e537",
				"597e076b-d67f-4280-852d-38f2d21bcc8e",
				"e2c483d1-be30-42f1-a53c-0b48257dc729",
				"176061a2-8a39-4bd3-a7a0-6bb92442d134",
				"3d0cb3ed-addb-4f0d-883c-d1c3fa420dc1",
				"cb1d484f-9466-47e2-8fde-bf11e68e7635",
				"4aee5faa-ceba-4207-963f-0d9e388d2726",
				"468b8376-2549-4325-9bd4-2ca038377ef8",
				"0a184514-3816-417c-9a98-fb4bdc61b872",
				"6dce2e04-2560-4446-9a07-6089d812b92b",
				"c913b2fb-919f-4848-a192-eb548cb8676b",
				"a533097a-ac3a-4a34-a624-b5f5b3c554a3",
				"44b74fef-a89c-4f0d-9065-0dd2a8cbe10a"
			],
			template_name: "lettre-membres-novembre"
		},
		subject: "Guardiens grandit grâce à vous : quoi de neuf ?",
		body: "Gabarit dédié lettre-membres-novembre : lettre d'Elisa et Jérémie, nouveautés (entraide, sorties, projets participatifs), question à laquelle on répond par email, avis Google, film Tout au nord.",
		ctaEnabled: false,
		ctaLabel: "",
		ctaUrl: "",
		utmEnabled: false,
		utmCampaign: "lettre_membres_novembre",
		utmContent: "cta"
	}
];
/** utm_campaign saisi, sinon objet slugifié (clé anti-doublon des emails libres). */
function campaignKey(utmCampaign, subject) {
	const auto = subject.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "campagne";
	return utmCampaign.trim() || auto;
}
var AdminMassEmails = () => {
	const [segment, setSegment] = (0, import_react.useState)("tous");
	const [filters, setFilters] = (0, import_react.useState)({});
	const [subject, setSubject] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [ctaEnabled, setCtaEnabled] = (0, import_react.useState)(false);
	const [ctaLabel, setCtaLabel] = (0, import_react.useState)("");
	const [ctaUrl, setCtaUrl] = (0, import_react.useState)("");
	const [utmEnabled, setUtmEnabled] = (0, import_react.useState)(true);
	const [utmCampaign, setUtmCampaign] = (0, import_react.useState)("");
	const [utmContent, setUtmContent] = (0, import_react.useState)("cta");
	const [recipientCount, setRecipientCount] = (0, import_react.useState)(null);
	const [helpsWithCount, setHelpsWithCount] = (0, import_react.useState)(null);
	const [variantCounts, setVariantCounts] = (0, import_react.useState)(null);
	const [departureCounts, setDepartureCounts] = (0, import_react.useState)(null);
	const [noelV2Counts, setNoelV2Counts] = (0, import_react.useState)(null);
	const [noelTestMode, setNoelTestMode] = (0, import_react.useState)("responder_noel");
	const [noelV3TestMode, setNoelV3TestMode] = (0, import_react.useState)("pret");
	const [noelV3Counts, setNoelV3Counts] = (0, import_react.useState)(null);
	const [countLoading, setCountLoading] = (0, import_react.useState)(false);
	const [previewOpen, setPreviewOpen] = (0, import_react.useState)(false);
	const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
	const [confirmInput, setConfirmInput] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [activePreset, setActivePreset] = (0, import_react.useState)("");
	const [aiObjective, setAiObjective] = (0, import_react.useState)("");
	const [aiAudience, setAiAudience] = (0, import_react.useState)("");
	const [aiTone, setAiTone] = (0, import_react.useState)("chaleureux");
	const [aiKeyPoints, setAiKeyPoints] = (0, import_react.useState)("");
	const [aiLoading, setAiLoading] = (0, import_react.useState)(false);
	const [subjectSuggestions, setSubjectSuggestions] = (0, import_react.useState)([]);
	const [testLoading, setTestLoading] = (0, import_react.useState)(false);
	const bodyRef = (0, import_react.useRef)(null);
	const aiPanelRef = (0, import_react.useRef)(null);
	const [searchParams, setSearchParams] = useSearchParams();
	(0, import_react.useEffect)(() => {
		const objective = searchParams.get("ai_objective");
		const points = searchParams.get("ai_points");
		if (!objective && !points) return;
		if (objective) setAiObjective(objective.slice(0, 400));
		if (points) setAiKeyPoints(points.slice(0, 400));
		toast.success("Brief pré-rempli depuis l'analyse IA");
		const next = new URLSearchParams(searchParams);
		next.delete("ai_objective");
		next.delete("ai_points");
		setSearchParams(next, { replace: true });
		requestAnimationFrame(() => {
			aiPanelRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		});
	}, []);
	const callAi = (0, import_react.useCallback)(async (payload) => {
		setAiLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("admin-draft-mass-email", { body: payload });
			if (error) throw new Error(error.message || "Erreur assistant IA");
			if (data?.error) throw new Error(data.error);
			return data;
		} catch (e) {
			toast.error(e.message || "Erreur assistant IA");
			return null;
		} finally {
			setAiLoading(false);
		}
	}, []);
	const handleAiGenerate = async () => {
		if (!aiObjective.trim()) {
			toast.error("Précisez l'objectif de l'email.");
			return;
		}
		const data = await callAi({
			action: "generate",
			brief: {
				objective: aiObjective.trim(),
				audience: aiAudience.trim(),
				tone: aiTone.trim(),
				key_points: aiKeyPoints.trim()
			}
		});
		if (data?.subject) setSubject(String(data.subject).slice(0, 100));
		if (data?.body) setBody(String(data.body).slice(0, 2e3));
		if (data?.subject || data?.body) toast.success("Brouillon généré.");
	};
	const handleAiRefine = async (action) => {
		if (!body.trim()) return;
		const data = await callAi({
			action,
			subject,
			body
		});
		if (data?.subject) setSubject(String(data.subject).slice(0, 100));
		if (data?.body) setBody(String(data.body).slice(0, 2e3));
		if (data?.subject || data?.body) toast.success("Brouillon mis à jour.");
	};
	const handleAiSubjects = async () => {
		const data = await callAi({
			action: "subjects",
			subject,
			body
		});
		const list = Array.isArray(data?.subjects) ? data.subjects.slice(0, 3) : [];
		if (list.length === 0) {
			toast.error("Aucune proposition reçue.");
			return;
		}
		setSubjectSuggestions(list.map(String));
	};
	const applyBodyTransform = (transform, fallback) => {
		const el = bodyRef.current;
		const current = body;
		let start = current.length;
		let end = current.length;
		if (el) {
			start = el.selectionStart ?? current.length;
			end = el.selectionEnd ?? current.length;
		}
		const selected = current.slice(start, end);
		const replacement = selected ? transform(selected) : fallback ?? transform("");
		const next = (current.slice(0, start) + replacement + current.slice(end)).slice(0, 2e3);
		setBody(next);
		requestAnimationFrame(() => {
			if (!el) return;
			el.focus();
			const caret = Math.min(2e3, start + replacement.length);
			el.setSelectionRange(caret, caret);
		});
	};
	const handleBold = () => {
		applyBodyTransform((s) => `<strong>${s}</strong>`, "<strong></strong>");
	};
	const handleLink = () => {
		const url = window.prompt("URL du lien (https:// obligatoire)");
		if (!url) return;
		if (!url.startsWith("https://")) {
			toast.error("L'URL doit commencer par https://");
			return;
		}
		applyBodyTransform((s) => `<a href="${url}">${s || url}</a>`);
	};
	const handleInsertFirstName = () => {
		applyBodyTransform((s) => `{prénom}${s}`, "{prénom}");
	};
	const handleSendTest = async () => {
		if (!subject.trim() || body.trim().length < 20) return;
		setTestLoading(true);
		try {
			const { data, error } = await supabase.functions.invoke("admin-send-test-email", { body: {
				subject: subject.trim(),
				body: body.trim(),
				cta_label: ctaEnabled ? ctaLabel.trim() : void 0,
				cta_url: ctaEnabled ? withUtm(ctaUrl.trim()) : void 0,
				template_name: filters.template_name || void 0,
				...filters.template_name === "owner-noel-2026" ? { noel_test_mode: noelTestMode } : {},
				...filters.noel_v3 ? { noel_v3_test_mode: noelV3TestMode } : {}
			} });
			if (error) throw new Error(error.message || "Erreur d'envoi test");
			if (data?.error) throw new Error(data.error);
			toast.success(`Email de test envoyé à ${data?.to ?? "vous"}`);
		} catch (e) {
			toast.error(e.message || "Erreur d'envoi test");
		} finally {
			setTestLoading(false);
		}
	};
	const applyPreset = (0, import_react.useCallback)((key) => {
		if (ARCHIVED_PRESET_KEYS.has(key)) return;
		const p = CAMPAIGN_PRESETS.find((x) => x.key === key);
		if (!p) return;
		setSegment(p.segment);
		setFilters(p.filters);
		setSubject(p.subject);
		setBody(p.body);
		setCtaEnabled(p.ctaEnabled);
		setCtaLabel(p.ctaLabel);
		setCtaUrl(p.ctaUrl);
		setUtmEnabled(p.utmEnabled);
		setUtmCampaign(p.utmCampaign);
		setUtmContent(p.utmContent);
		setActivePreset(key);
	}, []);
	const [history, setHistory] = (0, import_react.useState)([]);
	const [historyLoading, setHistoryLoading] = (0, import_react.useState)(true);
	const [historyCounts, setHistoryCounts] = (0, import_react.useState)(null);
	const [historyDeferred, setHistoryDeferred] = (0, import_react.useState)(null);
	const loadHistory = (0, import_react.useCallback)(async () => {
		setHistoryLoading(true);
		const { data } = await supabase.from("mass_emails").select("id, created_at, segment, subject, body, cta_label, cta_url, recipients_count, status, enqueued_count, sent_count, failed_count, skipped_count, filters").order("created_at", { ascending: false }).limit(20);
		const rows = data || [];
		setHistory(rows);
		let counts = null;
		try {
			const ids = rows.map((r) => r.id);
			const res = ids.length ? await fetchAllRows((from, to) => supabase.from("mass_email_sends").select("mass_email_id,recipient_email,status,first_clicked_at").in("mass_email_id", ids).order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, to)) : { rows: [] };
			counts = countsByCampaign(res.rows);
			setHistoryCounts(counts);
		} catch (e) {
			console.error("[AdminMassEmails] compteurs d'envoi indisponibles", e);
			setHistoryCounts(null);
		}
		if (counts) try {
			const candidates = rows.filter((r) => massOutcome(r.status, counts.get(r.id)?.sent ?? 0, 0) !== null);
			const prefixes = /* @__PURE__ */ new Set();
			for (const r of candidates) {
				const sit = r.segment === "listing_proximity" ? r.filters?.sit_id : void 0;
				if (sit && /^[0-9a-f-]{36}$/i.test(sit)) prefixes.add(`listing-proximity-${sit}-`);
				else prefixes.add(`mass-${r.id}-`);
			}
			const deferred = [];
			for (const prefix of prefixes) {
				const res = await fetchAllRows((from, to) => supabase.from("email_deferred_queue").select("id,idempotency_key,status,created_at").like("idempotency_key", `${prefix}%`).eq("status", "sent").order("id", { ascending: true }).range(from, to));
				deferred.push(...res.rows);
			}
			setHistoryDeferred(deferredSentByCampaign(rows, deferred));
		} catch (e) {
			console.error("[AdminMassEmails] reports indisponibles", e);
			setHistoryDeferred(null);
		}
		setHistoryLoading(false);
	}, []);
	(0, import_react.useEffect)(() => {
		loadHistory();
	}, [loadHistory]);
	const [cancelTarget, setCancelTarget] = (0, import_react.useState)(null);
	const [cancelling, setCancelling] = (0, import_react.useState)(false);
	const handleCancelCampaign = async () => {
		if (!cancelTarget) return;
		setCancelling(true);
		try {
			const { error } = await supabase.functions.invoke("cancel-mass-email", { body: { campaign_id: cancelTarget.id } });
			if (error) throw error;
			toast.success("Campagne annulée");
			setCancelTarget(null);
			await loadHistory();
		} catch (e) {
			toast.error(`Annulation impossible : ${e.message ?? "erreur inconnue"}`);
		} finally {
			setCancelling(false);
		}
	};
	const resetCampaign = (0, import_react.useCallback)(() => {
		setActivePreset("");
		setSubject("");
		setBody("");
		setCtaEnabled(false);
		setCtaLabel("");
		setCtaUrl("");
		setUtmCampaign("");
		setUtmContent("cta");
	}, []);
	const handleDuplicate = (0, import_react.useCallback)((row) => {
		resetCampaign();
		setSegment(row.segment || "tous");
		setFilters({});
		setSubject((row.subject || "").slice(0, 100));
		toast.success("Campagne dupliquée : objet repris, corps à écrire");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	}, [resetCampaign]);
	(0, import_react.useEffect)(() => {
		const timer = setTimeout(async () => {
			setCountLoading(true);
			try {
				const { data, error } = await supabase.functions.invoke("send-mass-email", { body: {
					mode: "count",
					segment,
					filters,
					utm_campaign: filters.template_name ? void 0 : campaignKey(utmCampaign, subject)
				} });
				if (error) throw error;
				setRecipientCount(data?.count ?? 0);
				setHelpsWithCount(typeof data?.helps_with_count === "number" ? data.helps_with_count : null);
				setVariantCounts(typeof data?.variant_a === "number" && typeof data?.variant_b === "number" ? {
					a: data.variant_a,
					b: data.variant_b
				} : null);
				setDepartureCounts(typeof data?.holdout_excluded === "number" || typeof data?.already_answered === "number" || typeof data?.pressure_excluded === "number" || typeof data?.already_received === "number" ? {
					holdout: data.holdout_excluded ?? null,
					answered: data.already_answered ?? null,
					pressure: data.pressure_excluded ?? null,
					received: data.already_received ?? null,
					admins: data.admins_excluded ?? null
				} : null);
				setNoelV3Counts(data?.noel_v3_variants ? {
					pret: data.noel_v3_variants.pret ?? 0,
					photo: data.noel_v3_variants.photo ?? 0,
					logement: data.noel_v3_variants.logement ?? 0,
					hold: data.departure_hold_excluded ?? 0,
					received: data.noel_already_received ?? 0,
					relance: typeof data.relance_targets === "number" ? data.relance_targets : null
				} : null);
				setNoelV2Counts(typeof data?.responders_noel === "number" ? {
					noel: data.responders_noel,
					hiver: data.responders_hiver ?? 0,
					other: data.other_period_excluded ?? 0
				} : null);
			} catch {
				setNoelV3Counts(null);
				setNoelV2Counts(null);
				setDepartureCounts(null);
				setRecipientCount(null);
				setHelpsWithCount(null);
				setVariantCounts(null);
			}
			setCountLoading(false);
		}, 500);
		return () => clearTimeout(timer);
	}, [
		segment,
		filters,
		utmCampaign,
		subject
	]);
	const helpsWithRequired = filters.min_helps_with_profiles ?? 0;
	const helpsWithBlocked = helpsWithRequired > 0 && helpsWithCount !== null && helpsWithCount < helpsWithRequired;
	const internalBlock = internalTextBlocking(body, filters.template_name);
	const isValid = subject.trim().length > 0 && body.trim().length >= 20 && (recipientCount ?? 0) > 0 && !helpsWithBlocked && internalBlock.length === 0 && (!ctaEnabled || ctaLabel.trim().length > 0 && ctaUrl.startsWith("https://"));
	const effectiveCampaign = campaignKey(utmCampaign, subject);
	/** Ajoute les UTM à une URL guardiens.fr ; laisse intacte une URL externe. */
	const withUtm = (rawUrl) => {
		try {
			const u = new URL(rawUrl);
			if (!/(^|\.)guardiens\.fr$|lovable\.app$/.test(u.hostname) || !utmEnabled) return rawUrl;
			u.searchParams.set("utm_source", "email");
			u.searchParams.set("utm_medium", "transac");
			u.searchParams.set("utm_campaign", effectiveCampaign);
			u.searchParams.set("utm_content", utmContent.trim() || "cta");
			return u.toString();
		} catch {
			return rawUrl;
		}
	};
	const handleSend = async () => {
		setConfirmOpen(false);
		setSending(true);
		try {
			const { data, error } = await supabase.functions.invoke("send-mass-email", { body: {
				mode: "send",
				segment,
				filters,
				subject: subject.trim(),
				body: body.trim(),
				cta_label: ctaEnabled ? ctaLabel.trim() : void 0,
				cta_url: ctaEnabled ? withUtm(ctaUrl.trim()) : void 0,
				utm_campaign: filters.template_name ? void 0 : effectiveCampaign,
				expected_count: Number(confirmInput),
				...typeof recipientCount === "number" ? { expected_recipient_count: recipientCount } : {}
			} });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			const launched = typeof data?.queued === "number" ? data.queued : typeof data?.sent === "number" ? data.sent : 0;
			toast.success(`Envoi lancé, ${launched} emails en cours d'expédition`);
			setSubject("");
			setBody("");
			setCtaEnabled(false);
			setCtaLabel("");
			setCtaUrl("");
			loadHistory();
		} catch (err) {
			toast.error(err.message || "Erreur lors de l'envoi");
		} finally {
			setSending(false);
		}
	};
	const previewBody = body.replace(/\{prénom\}/gi, "Camille");
	const previewHtml = buildPreviewHtml(subject.replace(/\{prénom\}/gi, "Camille"), previewBody, ctaEnabled ? ctaLabel : void 0, ctaEnabled ? withUtm(ctaUrl) : void 0);
	const lowerBody = body.toLowerCase();
	const spamFound = SPAM_TRIGGERS.filter((w) => lowerBody.includes(w.toLowerCase()));
	const hasInsecureLinks = /http:\/\//i.test(body);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Envois groupés",
				description: "Préparez, vérifiez puis envoyez une campagne à un segment de membres."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: CAMPAIGN_PRESETS.filter((p) => !ARCHIVED_PRESET_KEYS.has(p.key)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: activePreset === p.key ? "default" : "outline",
					size: "sm",
					onClick: () => applyPreset(p.key),
					children: p.label
				}, p.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "text-xs text-muted-foreground",
				"data-testid": "archived-presets",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer",
					children: "Archivés"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 pl-4",
					children: CAMPAIGN_PRESETS.filter((p) => ARCHIVED_PRESET_KEYS.has(p.key)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						p.label,
						" (",
						p.utmCampaign,
						"), non sélectionnable pour un envoi"
					] }, p.key))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MassEmailFiltersPanel, {
							segment,
							setSegment,
							filters,
							setFilters,
							onTargetingPreset: resetCampaign
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
								className: "text-base",
								children: "Estimation"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-primary",
							children: countLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3 w-3 animate-spin" }), " Calcul…"]
							}) : `→ ${recipientCount ?? "·"} destinataires correspondent à ces critères`
						}) })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: aiPanelRef }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							className: "pb-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
								className: "text-base flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " Rédiger avec l'IA"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 md:grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ai-objective",
												children: "Objectif"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: "ai-objective",
												rows: 2,
												placeholder: "Ex : inviter à publier une première petite mission",
												value: aiObjective,
												onChange: (e) => setAiObjective(e.target.value.slice(0, 400))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ai-audience",
												children: "Audience"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "ai-audience",
												placeholder: "Ex : membres inscrits n'ayant jamais publié",
												value: aiAudience,
												onChange: (e) => setAiAudience(e.target.value.slice(0, 200))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ai-tone",
												children: "Ton"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "ai-tone",
												placeholder: "Ex : chaleureux, direct",
												value: aiTone,
												onChange: (e) => setAiTone(e.target.value.slice(0, 100))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ai-key-points",
												children: "Points clés"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: "ai-key-points",
												rows: 2,
												placeholder: "Ex : gratuit, 3 minutes, exemples concrets",
												value: aiKeyPoints,
												onChange: (e) => setAiKeyPoints(e.target.value.slice(0, 400))
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											onClick: handleAiGenerate,
											disabled: aiLoading || !aiObjective.trim(),
											children: [aiLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 mr-2" }), "Générer le brouillon"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => handleAiRefine("shorten"),
											disabled: aiLoading || !body.trim(),
											children: "Raccourcir"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => handleAiRefine("warmer"),
											disabled: aiLoading || !body.trim(),
											children: "Réchauffer le ton"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => handleAiRefine("proofread"),
											disabled: aiLoading || !body.trim(),
											children: "Corriger"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: handleAiSubjects,
											disabled: aiLoading || !body.trim(),
											children: "3 idées d'objet"
										})
									]
								}),
								subjectSuggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Cliquez pour appliquer :"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: subjectSuggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "secondary",
											className: "h-auto py-1.5 px-3 text-xs whitespace-normal text-left",
											onClick: () => {
												setSubject(s.slice(0, 100));
												setSubjectSuggestions([]);
											},
											children: s
										}, i))
									})]
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-base",
							children: "Message"
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "subject",
											children: "Objet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "subject",
											placeholder: "Objet de l'email",
											value: subject,
											onChange: (e) => setSubject(e.target.value.slice(0, 100)),
											maxLength: 100
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground text-right",
											children: [subject.length, "/100"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "body",
											children: "Corps du message"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													type: "button",
													size: "sm",
													variant: "outline",
													onClick: handleBold,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bold, { className: "h-3.5 w-3.5 mr-1.5" }), " Gras"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													type: "button",
													size: "sm",
													variant: "outline",
													onClick: handleLink,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, { className: "h-3.5 w-3.5 mr-1.5" }), " Lien"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													type: "button",
													size: "sm",
													variant: "outline",
													onClick: handleInsertFirstName,
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-3.5 w-3.5 mr-1.5" }),
														" Insérer ",
														"{prénom}"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "body",
											ref: bodyRef,
											placeholder: "Rédigez votre message ici…",
											value: body,
											onChange: (e) => setBody(e.target.value.slice(0, 2e3)),
											maxLength: 2e3,
											rows: 8,
											className: "font-mono text-sm"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Mise en forme : gras et liens via les boutons ci-dessus. Les retours à la ligne sont conservés."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Astuce : insérez ",
												"{prénom}",
												" pour personnaliser (remplacé par le prénom de chaque destinataire, ou « Bonjour » si le prénom est absent)."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground text-right",
											children: [body.length, "/2000"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between pt-2 border-t border-border",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "cta-toggle",
										className: "text-sm",
										children: "Ajouter un bouton d'action"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										id: "cta-toggle",
										checked: ctaEnabled,
										onCheckedChange: setCtaEnabled
									})]
								}),
								ctaEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "cta-label",
											children: "Libellé du bouton"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "cta-label",
											placeholder: "Découvrir",
											value: ctaLabel,
											onChange: (e) => setCtaLabel(e.target.value)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "cta-url",
												children: "URL cible"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "cta-url",
												placeholder: "https://guardiens.fr/...",
												value: ctaUrl,
												onChange: (e) => setCtaUrl(e.target.value)
											}),
											ctaUrl && !ctaUrl.startsWith("https://") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-destructive",
												children: "L'URL doit commencer par https://"
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-3 border-t border-border space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "utm-toggle",
											className: "text-sm",
											children: "Suivi UTM (liens internes)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Ajouté automatiquement aux URL guardiens.fr"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
											id: "utm-toggle",
											checked: utmEnabled,
											onCheckedChange: setUtmEnabled
										})]
									}), utmEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														htmlFor: "utm-campaign",
														children: "utm_campaign"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														id: "utm-campaign",
														placeholder: campaignKey("", subject),
														value: utmCampaign,
														onChange: (e) => setUtmCampaign(e.target.value.replace(/[^a-z0-9-]/gi, "-").toLowerCase())
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground",
														children: "Auto depuis l'objet si vide"
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														htmlFor: "utm-content",
														children: "utm_content"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
														id: "utm-content",
														placeholder: "cta",
														value: utmContent,
														onChange: (e) => setUtmContent(e.target.value.replace(/[^a-z0-9-_]/gi, "-").toLowerCase())
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs text-muted-foreground",
														children: "Ex : cta, article, footer"
													})
												]
											}),
											ctaUrl.startsWith("https://") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "col-span-2 text-xs text-muted-foreground break-all bg-muted/40 p-2 rounded",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium",
														children: "URL finale :"
													}),
													" ",
													withUtm(ctaUrl)
												]
											})
										]
									})]
								})] })
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border-2 border-primary/30 bg-primary/5 p-5 space-y-3 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-start gap-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm font-semibold text-foreground",
											children: [
												"Prêt à envoyer la campagne « ",
												CAMPAIGN_PRESETS.find((p) => p.key === activePreset)?.label || "Personnalisée",
												" »"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Tout est pré-rempli et tracé (campaign : ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
													className: "font-mono",
													children: effectiveCampaign
												}),
												"). Cliquez ci-dessous pour ouvrir l'aperçu, puis confirmez l'envoi à",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-foreground",
													children: recipientCount ?? "·"
												}),
												" destinataires."
											]
										})]
									})
								}),
								internalBlock.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-medium text-destructive bg-destructive/10 rounded-lg p-3",
									"data-testid": "internal-text-block",
									children: [
										"Envoi bloqué : le corps contient un texte interne (",
										internalBlock.join(", "),
										"). Réécrivez le message avant l'envoi."
									]
								}),
								helpsWithBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-medium text-warning-foreground bg-warning-soft rounded-lg p-3",
									children: [
										"Envoi bloqué : ",
										helpsWithCount,
										" profils ont renseigné leur ligne d'entraide, le minimum requis est ",
										helpsWithRequired,
										". Lancez d'abord le segment A, « écrire sa ligne », puis revenez ici."
									]
								}),
								filters.noel_v3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "noel-v3-test-mode",
										className: "text-xs text-muted-foreground",
										children: "Variante du test"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										id: "noel-v3-test-mode",
										value: noelV3TestMode,
										onChange: (e) => setNoelV3TestMode(e.target.value),
										className: "w-full h-11 rounded-md border border-input bg-background px-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "pret",
												children: "Annonce prête"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "photo",
												children: "Il manque la photo"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "logement",
												children: "Trois questions"
											})
										]
									})]
								}),
								filters.template_name === "owner-noel-2026" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "noel-test-mode",
										className: "text-xs text-muted-foreground",
										children: "Version du test"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										id: "noel-test-mode",
										value: noelTestMode,
										onChange: (e) => setNoelTestMode(e.target.value),
										className: "w-full h-11 rounded-md border border-input bg-background px-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "responder_noel",
												children: "Mode répondant Noël"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "responder_hiver",
												children: "Mode répondant hiver"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "variant_a",
												children: "Variante A, non-répondant"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "variant_b",
												children: "Variante B, non-répondant"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									className: "w-full",
									disabled: testLoading || !subject.trim() || body.trim().length < 20,
									onClick: handleSendTest,
									children: [testLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "h-4 w-4 mr-2" }), "M'envoyer un test"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									className: "w-full h-14 text-base font-semibold shadow-md hover:shadow-lg transition-shadow",
									size: "lg",
									disabled: !isValid || sending,
									onClick: () => setPreviewOpen(true),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-5 w-5 mr-2" }),
										"Aperçu complet & envoi à ",
										recipientCount ?? "…",
										" destinataires"
									]
								}),
								!isValid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground text-center",
									children: "Renseignez l'objet, un corps d'au moins 20 caractères, et au moins 1 destinataire."
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Envois précédents"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: historyLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center py-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
				}) : history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground text-center py-8",
					children: "Aucun envoi pour l'instant."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Segment" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Objet" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Dest."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Progression" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Statut" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Action"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: history.map((row) => {
					const live = historyCounts?.get(row.id);
					const sent = live ? live.sent : 0;
					const later = historyDeferred?.get(row.id) ?? 0;
					const outcome = live && historyDeferred ? massOutcome(row.status, sent, later) : null;
					const meta = outcome ? OUTCOME_META[outcome] : STATUS_META[row.status] ?? {
						label: row.status,
						variant: "outline"
					};
					const enq = row.enqueued_count ?? 0;
					const failed = row.failed_count ?? 0;
					const skipped = row.skipped_count ?? 0;
					const hasCounters = enq > 0 || sent > 0 || failed > 0 || skipped > 0;
					const canCancel = CANCELLABLE_STATUSES.has(row.status);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs whitespace-nowrap",
							children: format(new Date(row.created_at), "dd MMM yyyy", { locale: fr })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs",
							children: SEGMENT_LABELS[row.segment] || segmentLabel(row.segment)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs max-w-[120px] truncate",
							children: row.subject
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs text-right",
							children: live ? live.recipients : historyCounts ? 0 : "?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-xs",
							children: hasCounters ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [
									sent,
									enq > 0 ? ` / ${enq}` : "",
									(failed > 0 || skipped > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [failed > 0 ? ` · ${failed} échec${failed > 1 ? "s" : ""}` : "", skipped > 0 ? ` · ${skipped} ignoré${skipped > 1 ? "s" : ""}` : ""]
									}),
									outcome === "sent_later" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: ` · ${later} parti${later > 1 ? "s" : ""} plus tard`
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "·"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: meta.variant,
							className: `text-[10px] ${meta.className ?? ""}`,
							children: meta.label
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-7 text-xs",
									onClick: () => handleDuplicate(row),
									title: "Dupliquer cette campagne",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-3 w-3 mr-1" }), " Dupliquer"]
								}), canCancel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									className: "h-7 text-xs",
									onClick: () => setCancelTarget(row),
									children: "Annuler"
								}) : null]
							})
						})
					] }, row.id);
				}) })] }) })] }) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: previewOpen,
				onOpenChange: (open) => {
					setPreviewOpen(open);
					if (!open) setConfirmInput("");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-5xl max-h-[92vh] overflow-y-auto p-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
							className: "px-6 pt-6 pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Aperçu complet de l'envoi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Vérifiez chaque élément. L'envoi est définitif et irréversible une fois confirmé." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 pb-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border p-4 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold",
											children: "Audience"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm space-y-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Segment"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														variant: "outline",
														children: SEGMENT_LABELS[segment] || segmentLabel(segment)
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Destinataires"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-base",
														children: recipientCount ?? 0
													})]
												}),
												noelV3Counts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													noelV3Counts.relance !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-relance",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Ouvreurs sans clic du J0"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.relance
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-pret",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Annonce prête"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.pret
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-photo",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Il manque la photo"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.photo
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-logement",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Trois questions"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.logement
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-hold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Exclus, départ au printemps, en été ou plus tard"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.hold
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-v3-received",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Exclus, email de Noël déjà reçu"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV3Counts.received
														})]
													})
												] }),
												noelV2Counts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													"data-testid": "noel-responders-noel",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Répondants Noël"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium",
														children: noelV2Counts.noel
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													"data-testid": "noel-responders-hiver",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Répondants hiver"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium",
														children: noelV2Counts.hiver
													})]
												})] }),
												variantCounts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: noelV2Counts ? "Non-répondants A (gardiens proches)" : "Variante A (gardiens proches)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium",
														children: variantCounts.a
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: noelV2Counts ? "Non-répondants B (commune à ajouter)" : "Variante B (commune à ajouter)"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium",
														children: variantCounts.b
													})]
												})] }),
												departureCounts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													departureCounts.holdout !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "departure-holdout-count",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Groupe témoin exclu"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: departureCounts.holdout
														})]
													}),
													departureCounts.answered !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "departure-answered-count",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Déjà répondu"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: departureCounts.answered
														})]
													}),
													typeof departureCounts.pressure === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "pressure-excluded-count",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Exclus car 3 emails ou plus en 7 jours"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: departureCounts.pressure
														})]
													}),
													typeof departureCounts.received === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "already-received-count",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Déjà reçu, exclus"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: departureCounts.received
														})]
													}),
													noelV2Counts && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														"data-testid": "noel-other-period",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-muted-foreground",
															children: "Exclus, autre période"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: noelV2Counts.other
														})]
													})
												] })
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border p-4 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold",
											children: "Contenu"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-sm space-y-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Objet"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-medium text-right max-w-[60%] truncate",
														children: subject || "·"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Corps"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [body.length, " car."] })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-muted-foreground",
														children: "Bouton d'action"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ctaEnabled ? `« ${ctaLabel} »` : "Aucun" })]
												})
											]
										})]
									}),
									ctaEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border p-4 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-semibold",
												children: "Lien & tracking"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-muted-foreground break-all bg-muted/40 p-2 rounded",
												children: withUtm(ctaUrl) || "·"
											}),
											utmEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-1.5 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													children: ["campaign : ", effectiveCampaign]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													children: ["content : ", utmContent || "cta"]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-border p-4 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-sm font-semibold",
												children: "Contrôle qualité"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Indicatif : l'envoi reste possible."
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
												className: "space-y-1.5 text-xs",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
														className: "flex items-start gap-2",
														children: spamFound.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 mt-0.5 text-warning-foreground shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Mots déclencheurs spam détectés : ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium",
															children: spamFound.join(", ")
														})] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 mt-0.5 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Aucun mot déclencheur spam repéré." })] })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
														className: "flex items-start gap-2",
														children: hasInsecureLinks ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5 mt-0.5 text-destructive shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lien non sécurisé (http://) présent dans le corps." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 mt-0.5 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Aucun lien non sécurisé." })] })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
														className: "flex items-start gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5 mt-0.5 text-success shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lien de désinscription présent (auto)." })]
													})
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-warning/40 bg-warning-soft/40 p-4 text-xs text-warning-foreground",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Action irréversible." }),
											" Une fois confirmé, l'email part immédiatement vers ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: recipientCount ?? 0 }),
											" destinataires. Aucun rappel possible."
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold",
									children: "Rendu de l'email"
								}), filters.template_name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rounded-lg border border-border p-4 text-sm text-muted-foreground",
									children: templatePreviewNotice(filters.template_name)
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "border border-border rounded-lg overflow-hidden bg-white max-h-[60vh] overflow-y-auto",
									dangerouslySetInnerHTML: { __html: previewHtml }
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-border px-6 py-4 flex flex-col sm:flex-row gap-2 justify-end bg-muted/30",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setPreviewOpen(false),
								children: "Retour à l'édition"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => {
									setConfirmInput("");
									setConfirmOpen(true);
								},
								disabled: !isValid,
								children: "Procéder à la confirmation finale"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmOpen,
				onOpenChange: (open) => {
					setConfirmOpen(open);
					if (!open) setConfirmInput("");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Dernier feu vert" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Pour confirmer l'envoi à ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [recipientCount ?? 0, " destinataires"] }),
								" ",
								"(",
								SEGMENT_LABELS[segment] || segmentLabel(segment),
								"), saisissez le nombre exact ci-dessous."
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "list-disc pl-5 text-xs text-muted-foreground",
								"data-testid": "exclusion-recap",
								children: exclusionRecap({
									received: departureCounts?.received,
									holdout: departureCounts?.holdout,
									pressure: departureCounts?.pressure,
									answered: departureCounts?.answered,
									admins: departureCounts?.admins
								}).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								autoFocus: true,
								inputMode: "numeric",
								placeholder: String(recipientCount ?? 0),
								value: confirmInput,
								onChange: (e) => setConfirmInput(e.target.value.replace(/\D/g, ""))
							}),
							ctaEnabled && utmEnabled && ctaUrl.startsWith("https://") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Tracking : ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: effectiveCampaign }),
									" / ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: utmContent || "cta" })
								]
							})
						]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: handleSend,
					disabled: sending || recipientCount === null || Number(confirmInput) !== recipientCount,
					children: sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), " Envoi en cours…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4 mr-2" }), " Envoyer maintenant"] })
				})] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!cancelTarget,
				onOpenChange: (open) => {
					if (!open && !cancelling) setCancelTarget(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Annuler cette campagne ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Objet :"
								}),
								" ",
								cancelTarget?.subject
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Statut actuel :"
								}),
								" ",
								cancelTarget ? STATUS_META[cancelTarget.status]?.label ?? cancelTarget.status : ""
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Les emails déjà envoyés ne peuvent pas être rappelés. Les destinataires restants ne recevront rien."
							})
						]
					})
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: cancelling,
					children: "Retour"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: (e) => {
						e.preventDefault();
						handleCancelCampaign();
					},
					disabled: cancelling,
					className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
					children: cancelling ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), " Annulation…"] }) : "Annuler la campagne"
				})] })] })
			})
		]
	});
};
function buildPreviewHtml(subject, body, ctaLabel, ctaUrl) {
	return `<div style="background-color:#FAF9F6;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.04)">
<tr><td style="padding:0;background:linear-gradient(135deg,#2C6E49 0%,#3a8a5d 100%);height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:24px 32px 8px;text-align:center;background-color:#ffffff">
<img src="https://guardiens.fr/logo-guardiens.png" alt="Guardiens" width="110" style="display:block;margin:0 auto;height:auto"/>
</td></tr>
<tr><td style="padding:20px 32px 8px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#1a1a1a;font-weight:700">${(subject || "Objet de l'email").replace(/</g, "&lt;")}</h1>
<div style="margin:0;font-size:14px;line-height:1.75;color:#3a3a3a;white-space:pre-line">${body || "Corps du message…"}</div>
</td></tr>
${ctaLabel && ctaUrl ? `<tr><td align="center" style="padding:32px 0 8px">
<a href="${ctaUrl}" style="display:inline-block;padding:14px 32px;background-color:#2C6E49;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:16px;box-shadow:0 4px 12px rgba(44,110,73,0.25)">${ctaLabel.replace(/</g, "&lt;")}</a>
</td></tr>` : ""}
<tr><td style="padding:24px 32px"></td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #eee;background-color:#FAF9F6;text-align:center">
<p style="margin:0 0 4px;font-size:12px;color:#555;font-weight:600">Guardiens</p>
<p style="margin:0;font-size:11px;color:#888">L'entraide locale entre propriétaires et gardiens d'animaux.</p>
</td></tr>
</table>
</td></tr></table></div>`;
}
//#endregion
export { campaignKey, AdminMassEmails as default, templatePreviewNotice };
