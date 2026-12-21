import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as ArrowLeft } from "../_libs/lucide-react5.mjs";
import { t as Ban } from "../_libs/lucide-react11.mjs";
import { t as Car } from "../_libs/lucide-react27.mjs";
import { t as House } from "../_libs/lucide-react84.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as Mail } from "../_libs/lucide-react104.mjs";
import { t as MessageSquare } from "../_libs/lucide-react113.mjs";
import { t as Phone } from "../_libs/lucide-react123.mjs";
import { t as Save } from "../_libs/lucide-react130.mjs";
import { t as Sprout } from "../_libs/lucide-react144.mjs";
import { t as Wifi } from "../_libs/lucide-react165.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as toast } from "./use-toast-KrvZ-dr_.mjs";
import { a as writeFormDraft, i as readFormDraft, n as getFormDraftSavedAt, t as clearFormDraft } from "./formDraft-B7qg1WCV.mjs";
import { t as useUnsavedChanges } from "./useUnsavedChanges-BRVNdquG.mjs";
import { t as DraftStatus } from "./DraftStatus-zQPObY1r.mjs";
import { t as markHouseGuideRead } from "./houseGuideRead-1THa7cbZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/HouseGuide-D-m0VB-X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Champs jamais écrits dans le stockage du navigateur.
* Ce sont les moyens d'entrer physiquement dans la maison (adresse exacte,
* codes d'accès, instructions de clés) et le mot de passe du réseau WiFi.
* Sur un poste partagé, une copie locale en clair les exposerait pendant
* sept jours. Les dix neuf autres champs restent protégés contre la perte.
*/
var SENSITIVE_FIELDS = [
	"exact_address",
	"access_codes",
	"key_instructions",
	"wifi_password"
];
/** Retire les champs sensibles avant écriture locale. */
var stripSensitive = (g) => {
	const copy = { ...g };
	for (const field of SENSITIVE_FIELDS) delete copy[field];
	return copy;
};
var emptyGuide = (propertyId, userId) => ({
	property_id: propertyId,
	user_id: userId,
	exact_address: "",
	access_codes: "",
	key_instructions: "",
	wifi_name: "",
	wifi_password: "",
	wifi_instructions: "",
	vet_name: "",
	vet_phone: "",
	vet_address: "",
	emergency_contact_name: "",
	emergency_contact_phone: "",
	neighbor_name: "",
	neighbor_phone: "",
	plumber_phone: "",
	electrician_phone: "",
	detailed_instructions: "",
	trash_days: "",
	heating_instructions: "",
	appliance_notes: "",
	parking_instructions: "",
	mail_instructions: "",
	plants_watering: "",
	forbidden_zones: "",
	owner_message: "",
	published: false
});
var Section = ({ icon: Icon, title, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "mt-6",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 mb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "h-4 w-4 text-primary",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-base font-semibold",
			children: title
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children
	})]
});
var ReadOnlyContext = (0, import_react.createContext)(false);
var Field = ({ label, value, onChange, placeholder, type = "text" }) => {
	const readOnly = (0, import_react.useContext)(ReadOnlyContext);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: "text-xs font-medium text-muted-foreground mb-1 block",
		children: label
	}), readOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `text-sm whitespace-pre-line ${value ? "text-foreground" : "text-muted-foreground italic"}`,
		children: value || "Non renseigné"
	}) : type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
		value,
		onChange: (e) => onChange(e.target.value),
		placeholder,
		className: "text-sm",
		rows: 3
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
		value,
		onChange: (e) => onChange(e.target.value),
		placeholder,
		className: "text-sm"
	})] });
};
var HouseGuide = () => {
	const { propertyId } = useParams$1();
	const { user } = useAuth();
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [access, setAccess] = (0, import_react.useState)("denied");
	const markedReadRef = (0, import_react.useRef)(null);
	const [openDate, setOpenDate] = (0, import_react.useState)(null);
	const legacyDraftKey = propertyId && user ? `house-guide:${user.id}:${propertyId}` : null;
	const localDraftKey = propertyId && user ? `house-guide:v2:${user.id}:${propertyId}` : null;
	const [draftState, setDraftState] = (0, import_react.useState)("idle");
	const [localDraftSavedAt, setLocalDraftSavedAt] = (0, import_react.useState)(null);
	const [localDraftRestored, setLocalDraftRestored] = (0, import_react.useState)(false);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const loadedRef = (0, import_react.useRef)(false);
	useUnsavedChanges(dirty);
	(0, import_react.useEffect)(() => {
		if (legacyDraftKey) clearFormDraft(legacyDraftKey);
		if (!localDraftKey) return;
		const existing = readFormDraft(localDraftKey);
		if (existing && SENSITIVE_FIELDS.some((f) => f in existing)) clearFormDraft(localDraftKey);
	}, [legacyDraftKey, localDraftKey]);
	(0, import_react.useEffect)(() => {
		if (!propertyId || !user) return;
		const load = async () => {
			const [{ data: property }, { data }] = await Promise.all([supabase.from("properties").select("id, user_id").eq("id", propertyId).maybeSingle(), supabase.from("house_guides").select("*").eq("property_id", propertyId).maybeSingle()]);
			const isOwner = !!property && property.user_id === user.id;
			const base = emptyGuide(propertyId, user.id);
			let loaded = base;
			if (data) {
				const merged = { ...base };
				for (const key of Object.keys(base)) {
					const v = data[key];
					if (key === "published") merged[key] = v === true;
					else if (typeof v === "string") merged[key] = v;
				}
				merged.id = data.id;
				loaded = merged;
			}
			if (isOwner && localDraftKey) {
				const local = readFormDraft(localDraftKey);
				const localSavedAt = getFormDraftSavedAt(localDraftKey);
				const remoteUpdatedAt = data?.updated_at ? new Date(data.updated_at).getTime() : null;
				if (local && localSavedAt !== null && (remoteUpdatedAt === null || localSavedAt > remoteUpdatedAt)) {
					const candidate = {
						...loaded,
						...local,
						id: loaded.id
					};
					if (JSON.stringify({
						...candidate,
						id: void 0
					}) !== JSON.stringify({
						...loaded,
						id: void 0
					})) {
						loaded = candidate;
						setLocalDraftRestored(true);
					}
				}
			}
			setGuide(loaded);
			if (isOwner) setAccess("owner");
			else if (data) {
				setAccess("readable");
				if (markedReadRef.current !== propertyId) {
					markedReadRef.current = propertyId;
					markHouseGuideRead(propertyId);
				}
			} else {
				const { data: apps } = await supabase.from("applications").select("status, sit:sits!inner(id, start_date, property_id, status)").eq("sitter_id", user.id).eq("status", "accepted").eq("sits.property_id", propertyId);
				const upcoming = (apps ?? []).map((a) => a.sit).filter((s) => s && (s.status === "confirmed" || s.status === "in_progress") && s.start_date).sort((a, b) => a.start_date.localeCompare(b.start_date))[0];
				if (upcoming) {
					const start = /* @__PURE__ */ new Date(`${upcoming.start_date}T00:00:00`);
					const open = /* @__PURE__ */ new Date(start.getTime() - 6048e5);
					setOpenDate(open);
					setAccess("pending");
				} else setAccess("denied");
			}
			setLoading(false);
			setTimeout(() => {
				loadedRef.current = true;
			}, 300);
		};
		load();
	}, [propertyId, user]);
	(0, import_react.useEffect)(() => {
		if (!guide || !localDraftKey || access !== "owner" || !loadedRef.current || !dirty) return;
		setDraftState("saving");
		const t = setTimeout(() => {
			writeFormDraft(localDraftKey, stripSensitive(guide));
			setLocalDraftSavedAt(Date.now());
			setDraftState("saved");
		}, 400);
		return () => clearTimeout(t);
	}, [
		guide,
		localDraftKey,
		access,
		dirty
	]);
	const update = (field, value) => {
		if (!guide) return;
		setDirty(true);
		setGuide({
			...guide,
			[field]: value
		});
	};
	const handleSave = async () => {
		if (!guide || !user) return;
		setSaving(true);
		const snapshot = { ...guide };
		const payload = {
			...guide,
			user_id: user.id,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		delete payload.id;
		try {
			if (guide.id) {
				const { error } = await supabase.from("house_guides").update(payload).eq("id", guide.id);
				if (error) throw error;
			} else {
				const { data, error } = await supabase.from("house_guides").insert(payload).select("id").single();
				if (error) throw error;
				if (data) setGuide({
					...guide,
					id: data.id
				});
			}
			if (localDraftKey) clearFormDraft(localDraftKey);
			setDirty(false);
			setLocalDraftRestored(false);
			setDraftState("idle");
			toast({ title: "Guide sauvegardé" });
		} catch (err) {
			console.error("[HouseGuide] save failed", err);
			setGuide(snapshot);
			toast({
				variant: "destructive",
				title: "Sauvegarde impossible",
				description: (err?.message || "Vérifiez votre connexion et réessayez.") + " Vos modifications ont été restaurées localement."
			});
		} finally {
			setSaving(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Chargement..."
	});
	if (!guide) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6",
		children: "Guide introuvable."
	});
	const isOwner = access === "owner";
	const Shell = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 md:p-10 max-w-2xl mx-auto pb-32",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/sits",
				className: "hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-bold mb-1",
				children: "Guide de la maison"
			}),
			children
		]
	});
	if (access === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 rounded-2xl border border-border bg-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground font-medium",
				children: "Guide bientôt accessible"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground mt-2 leading-relaxed",
				children: "Le propriétaire ouvre le guide 7 jours avant le début de la garde. Vous y trouverez l'adresse exacte, les codes d'accès, les contacts utiles et les consignes."
			}),
			openDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-foreground mt-3",
				children: [
					"Ouverture prévue le ",
					openDate.toLocaleDateString("fr-FR", {
						day: "numeric",
						month: "long",
						year: "numeric"
					}),
					"."
				]
			})
		]
	}) });
	if (access === "denied") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-6 rounded-2xl border border-border bg-card p-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground leading-relaxed",
			children: "Ce guide n'est pas accessible avec votre compte. Il est réservé au propriétaire du logement et au gardien retenu, à l'approche de la garde."
		})
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReadOnlyContext.Provider, {
		value: !isOwner,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-6 md:p-10 max-w-2xl mx-auto pb-32",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "robots",
					content: "noindex, nofollow"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/sits",
					className: "hidden md:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6",
					onClick: (e) => {
						if (!dirty) return;
						if (!window.confirm("Des modifications ne sont pas encore enregistrées. Quitter cette page maintenant ?")) e.preventDefault();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Retour"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-heading text-2xl font-bold mb-1",
					children: "Guide de la maison"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mb-3",
					children: isOwner ? "Ces informations seront partagées avec le gardien une fois la garde confirmée, 7 jours avant le début." : "Guide partagé par le propriétaire, en lecture seule."
				}),
				isOwner && localDraftRestored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-3",
					role: "status",
					children: "Nous avons retrouvé votre saisie en cours sur cet appareil et l'avons restaurée. Pensez à enregistrer le guide."
				}),
				isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 min-h-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftStatus, {
						state: draftState,
						savedAt: localDraftSavedAt
					}), dirty && draftState !== "saving" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Copie locale uniquement, enregistrez le guide pour le partager avec votre gardien."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					icon: House,
					title: "Adresse & accès",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Adresse exacte",
							value: guide.exact_address,
							onChange: (v) => update("exact_address", v),
							placeholder: "12 rue des Lilas, 75011 Paris"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Codes d'accès (digicode, portail, boîte à clé...)",
							value: guide.access_codes,
							onChange: (v) => update("access_codes", v),
							placeholder: "Digicode : 1234A, boîte à clé sous le pot",
							type: "textarea"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Remise des clés",
							value: guide.key_instructions,
							onChange: (v) => update("key_instructions", v),
							placeholder: "Clés cachées sous le pot du romarin, ou récupérées chez la gardienne au RDC",
							type: "textarea"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					icon: Car,
					title: "Stationnement",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Instructions de stationnement",
						value: guide.parking_instructions,
						onChange: (v) => update("parking_instructions", v),
						placeholder: "Place n°12 au sous-sol, ou stationnement libre rue des Acacias",
						type: "textarea"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					icon: Wifi,
					title: "WiFi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Nom du réseau",
							value: guide.wifi_name,
							onChange: (v) => update("wifi_name", v),
							placeholder: "MaisonDupont_5G"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Mot de passe",
							value: guide.wifi_password,
							onChange: (v) => update("wifi_password", v),
							placeholder: "••••••••"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Précisions WiFi",
						value: guide.wifi_instructions,
						onChange: (v) => update("wifi_instructions", v),
						placeholder: "Box dans le salon, redémarrer en cas de coupure",
						type: "textarea"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					icon: Phone,
					title: "Contacts utiles",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground -mt-1",
							children: "Vétérinaire"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Nom",
								value: guide.vet_name,
								onChange: (v) => update("vet_name", v),
								placeholder: "Dr. Martin"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Téléphone",
								value: guide.vet_phone,
								onChange: (v) => update("vet_phone", v),
								placeholder: "01 23 45 67 89"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Adresse du vétérinaire",
							value: guide.vet_address,
							onChange: (v) => update("vet_address", v),
							placeholder: "5 avenue Victor Hugo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-3",
							children: "Contact d'urgence"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Nom",
								value: guide.emergency_contact_name,
								onChange: (v) => update("emergency_contact_name", v),
								placeholder: "Marie (proche)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Téléphone",
								value: guide.emergency_contact_phone,
								onChange: (v) => update("emergency_contact_phone", v),
								placeholder: "06 12 34 56 78"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-3",
							children: "Personne de confiance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Nom",
								value: guide.neighbor_name,
								onChange: (v) => update("neighbor_name", v),
								placeholder: "Jean (2ème étage)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Téléphone",
								value: guide.neighbor_phone,
								onChange: (v) => update("neighbor_phone", v),
								placeholder: "06 98 76 54 32"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground mt-3",
							children: "Artisans"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Plombier",
								value: guide.plumber_phone,
								onChange: (v) => update("plumber_phone", v),
								placeholder: "01 23 45 67 89"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Électricien",
								value: guide.electrician_phone,
								onChange: (v) => update("electrician_phone", v),
								placeholder: "01 98 76 54 32"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
					icon: Info,
					title: "Consignes de la maison",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Instructions détaillées",
							value: guide.detailed_instructions,
							onChange: (v) => update("detailed_instructions", v),
							placeholder: "Fermer les volets le soir, sortir la poubelle le mardi soir...",
							type: "textarea"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Jours de poubelle",
							value: guide.trash_days,
							onChange: (v) => update("trash_days", v),
							placeholder: "Mardi et vendredi matin"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Chauffage / climatisation",
							value: guide.heating_instructions,
							onChange: (v) => update("heating_instructions", v),
							placeholder: "Thermostat dans le couloir, régler à 20°C",
							type: "textarea"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Notes sur les appareils",
							value: guide.appliance_notes,
							onChange: (v) => update("appliance_notes", v),
							placeholder: "Machine à laver : programme 30°, séchoir interdit pour la laine...",
							type: "textarea"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					icon: Sprout,
					title: "Plantes",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Arrosage des plantes",
						value: guide.plants_watering,
						onChange: (v) => update("plants_watering", v),
						placeholder: "Plantes du salon : tous les 2 jours. Plantes du balcon : 1 fois par semaine.",
						type: "textarea"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					icon: Mail,
					title: "Courrier",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Gestion du courrier",
						value: guide.mail_instructions,
						onChange: (v) => update("mail_instructions", v),
						placeholder: "Vider la boîte aux lettres tous les 2-3 jours et déposer le courrier sur la console de l'entrée",
						type: "textarea"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					icon: Ban,
					title: "Zones interdites",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pièces ou zones à ne pas utiliser",
						value: guide.forbidden_zones,
						onChange: (v) => update("forbidden_zones", v),
						placeholder: "Bureau au 1er étage fermé à clé, cave réservée au propriétaire",
						type: "textarea"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
					icon: MessageSquare,
					title: "Mot d'accueil",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Message personnel pour le gardien",
						value: guide.owner_message,
						onChange: (v) => update("owner_message", v),
						placeholder: "Bienvenue chez nous ! N'hésitez pas à utiliser les épices du placard et le café est offert.",
						type: "textarea"
					})
				}),
				isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-2xl border border-border bg-card p-4 flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium text-foreground",
						children: "Publier le guide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mt-1",
						children: "Une fois publié, le guide sera visible par le gardien retenu à partir de 7 jours avant le début de la garde."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						checked: guide.published,
						onCheckedChange: (v) => update("published", v),
						"aria-label": "Publier le guide"
					})]
				}),
				(guide.emergency_contact_name || guide.emergency_contact_phone) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-2xl border border-border bg-card px-4 py-3 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium text-foreground truncate",
						children: ["Contact urgence : ", guide.emergency_contact_name || guide.emergency_contact_phone]
					}), guide.emergency_contact_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						className: "shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `tel:${guide.emergency_contact_phone.replace(/\s/g, "")}`,
							"aria-label": `Appeler ${guide.emergency_contact_name || guide.emergency_contact_phone}`,
							children: "Appeler"
						})
					})]
				})
			]
		}), isOwner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed bottom-[calc(var(--bottom-nav-h,0px)+var(--cookie-banner-h,0px))] md:bottom-[var(--cookie-banner-h,0px)] left-0 right-0 md:left-64 bg-card border-t border-border p-4 z-40 pb-[max(1rem,env(safe-area-inset-bottom))]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-2xl mx-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "w-full h-12 text-base font-semibold gap-2",
					onClick: handleSave,
					disabled: saving,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-5 w-5" }), saving ? "Enregistrement..." : "Enregistrer le guide"]
				})
			})
		})]
	});
};
//#endregion
export { HouseGuide as default };
