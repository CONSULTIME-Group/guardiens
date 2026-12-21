import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Card } from "./card-uiWJze1z.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { t as Slider } from "./slider-D4k-d2bf.mjs";
import { r as haversineDistance } from "./geocode--nw7k58q.mjs";
import { n as declarableRadius, r as effectiveSearchRadius } from "./search-radius-DHZ6kSIs.mjs";
import { s as snapToAllowedRadius } from "./alertRadius-BHzrjwnf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MonSecteur-DBuz8gWF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Page /mon-secteur
*
* Atterrissage dédié des relances "code postal manquant". Elle ne demande que
* deux choses : le code postal (avec autocomplétion de commune) et le rayon de
* déplacement. Rien d'autre à l'écran, un seul bouton d'enregistrement.
*
* Après enregistrement, on ne renvoie pas la personne vers son profil : on lui
* montre immédiatement les gardes ouvertes dans son rayon, ou un message clair
* s'il n'y en a aucune, avec la proposition de créer une alerte sur sa zone.
*/
var formatDate = (iso) => {
	if (!iso) return "";
	try {
		return new Date(iso).toLocaleDateString("fr-FR", {
			day: "numeric",
			month: "long"
		});
	} catch {
		return "";
	}
};
/** Géocodage commune via geo.api.gouv.fr, cohérent avec le reste du produit. */
var geocodeCommune = async (postalCode, city) => {
	try {
		const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${postalCode}&fields=nom,centre&limit=20`);
		if (!res.ok) return null;
		const arr = await res.json();
		const match = arr.find((c) => c.nom.toLowerCase() === city.toLowerCase()) || arr[0];
		if (!match?.centre?.coordinates) return null;
		const [lng, lat] = match.centre.coordinates;
		return {
			lat,
			lng
		};
	} catch {
		return null;
	}
};
var MonSecteur = () => {
	const { user } = useAuth();
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [city, setCity] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [radius, setRadius] = (0, import_react.useState)(30);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [searching, setSearching] = (0, import_react.useState)(false);
	const [results, setResults] = (0, import_react.useState)(null);
	const [resultsError, setResultsError] = (0, import_react.useState)(null);
	const [alertCreated, setAlertCreated] = (0, import_react.useState)(false);
	const [creatingAlert, setCreatingAlert] = (0, import_react.useState)(false);
	const touchedRef = (0, import_react.useRef)(false);
	const savedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		trackEvent("secteur_page_opened");
	}, []);
	(0, import_react.useEffect)(() => {
		return () => {
			if (touchedRef.current && !savedRef.current) trackEvent("secteur_abandoned");
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const [{ data: profile }, { data: sitter }] = await Promise.all([supabase.from("profiles").select("city, postal_code").eq("id", user.id).maybeSingle(), supabase.from("sitter_profiles").select("geographic_radius").eq("user_id", user.id).maybeSingle()]);
			if (cancelled) return;
			setCity(profile?.city ?? "");
			setPostalCode(profile?.postal_code ?? "");
			setRadius(effectiveSearchRadius(sitter?.geographic_radius));
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	const searchNearby = (0, import_react.useCallback)(async (lat, lng, radiusKm) => {
		setSearching(true);
		setResultsError(null);
		try {
			const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const { data: sits, error: sitsError } = await supabase.from("sits").select("id, title, start_date, end_date, user_id").eq("status", "published").neq("user_id", user?.id ?? "").gte("end_date", todayIso).order("created_at", { ascending: false }).limit(500);
			if (sitsError) throw sitsError;
			const ownerIds = Array.from(new Set((sits ?? []).map((s) => s.user_id)));
			if (ownerIds.length === 0) {
				setResults([]);
				trackEvent("secteur_sits_found", { metadata: {
					count: 0,
					radius_km: radiusKm
				} });
				return;
			}
			const { data: owners, error: ownersError } = await supabase.from("public_profiles").select("id, latitude_approx, longitude_approx").in("id", ownerIds);
			if (ownersError) throw ownersError;
			const ownerById = new Map((owners ?? []).map((o) => [o.id, o]));
			const found = [];
			for (const s of sits ?? []) {
				const owner = ownerById.get(s.user_id);
				if (!owner?.latitude_approx || !owner?.longitude_approx) continue;
				const distance = haversineDistance(lat, lng, owner.latitude_approx, owner.longitude_approx);
				if (distance <= radiusKm) found.push({
					id: s.id,
					title: s.title,
					start_date: s.start_date,
					end_date: s.end_date,
					distance_km: Math.round(distance)
				});
			}
			found.sort((a, b) => a.distance_km - b.distance_km);
			setResults(found);
			trackEvent("secteur_sits_found", { metadata: {
				count: found.length,
				radius_km: radiusKm,
				postal_code: postalCode
			} });
		} catch {
			setResults(null);
			setResultsError("Impossible de charger les gardes ouvertes pour le moment.");
		} finally {
			setSearching(false);
		}
	}, [postalCode, user?.id]);
	const handleSave = async () => {
		if (!user) return;
		if (!/^\d{5}$/.test(postalCode)) {
			toast.error("Veuillez saisir un code postal à cinq chiffres.");
			return;
		}
		if (!city.trim()) {
			toast.error("Veuillez choisir votre commune.");
			return;
		}
		setSaving(true);
		try {
			const coords = await geocodeCommune(postalCode, city);
			const { error: profileError } = await supabase.from("profiles").update({
				city: city.trim(),
				postal_code: postalCode,
				country: "FR",
				...coords ? {
					latitude: coords.lat,
					longitude: coords.lng
				} : {}
			}).eq("id", user.id);
			if (profileError) throw profileError;
			const { error: sitterError } = await supabase.from("sitter_profiles").upsert({
				user_id: user.id,
				geographic_radius: declarableRadius(radius)
			}, { onConflict: "user_id" });
			if (sitterError) throw sitterError;
			savedRef.current = true;
			setSaved(true);
			trackEvent("secteur_saved", { metadata: {
				postal_code: postalCode,
				city: city.trim(),
				radius_km: radius
			} });
			toast.success("Votre secteur est enregistré.");
			if (coords) searchNearby(coords.lat, coords.lng, radius);
			else setResults([]);
		} catch {
			toast.error("L'enregistrement a échoué. Veuillez réessayer.");
		} finally {
			setSaving(false);
		}
	};
	const handleCreateAlert = async () => {
		setCreatingAlert(true);
		const { error } = await supabase.rpc("create_alert_preference", {
			p_label: city.trim() || postalCode,
			p_zone_type: "rayon",
			p_city: city.trim(),
			p_postal_code: postalCode,
			p_radius_km: snapToAllowedRadius(radius),
			p_departement: null,
			p_region_code: null,
			p_alert_types: ["gardes", "missions"],
			p_heure_envoi: "08:00",
			p_frequence: "quotidien"
		});
		setCreatingAlert(false);
		if (error) {
			if (error.message?.includes("Maximum 3 zones")) toast.error("Vous avez déjà trois zones d'alerte actives.");
			else toast.error("La création de l'alerte a échoué. Veuillez réessayer.");
			return;
		}
		setAlertCreated(true);
		toast.success("Votre alerte est active sur cette zone.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title: "Mon secteur",
		description: "Indiquez votre code postal et votre rayon de déplacement pour être prévenu des gardes qui s'ouvrent près de chez vous.",
		noindex: true
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl mx-auto px-4 pt-6 pb-16 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold text-foreground",
					children: "Mon secteur"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground leading-relaxed",
					children: "Sans secteur renseigné, nous ne pouvons pas vous prévenir quand une garde s'ouvre près de chez vous, et les propriétaires du coin ne vous voient pas dans leurs recherches."
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 rounded-lg bg-muted animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 rounded-lg bg-muted animate-pulse" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 w-40 rounded-lg bg-muted animate-pulse" })
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
						city,
						postalCode,
						showAbroadToggle: false,
						onChange: (partial) => {
							touchedRef.current = true;
							if (partial.city !== void 0) setCity(partial.city);
							if (partial.postal_code !== void 0) setPostalCode(partial.postal_code);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "secteur-radius",
									children: "Rayon de déplacement"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-sm font-semibold text-primary",
									children: [radius, " km"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
								id: "secteur-radius",
								value: [radius],
								onValueChange: (v) => {
									touchedRef.current = true;
									setRadius(v[0]);
								},
								min: 5,
								max: 200,
								step: 5
							}),
							radius > 30 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Pour l'entraide, vous recevez les besoins à moins de 30 km."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSave,
						disabled: saving,
						className: "w-full h-12",
						children: saving ? "Enregistrement en cours" : "Enregistrer mon secteur"
					})
				]
			}),
			saved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-foreground",
						children: "Les gardes ouvertes dans votre rayon"
					}),
					searching && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Recherche en cours."
					}),
					!searching && resultsError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: resultsError
					}),
					!searching && !resultsError && results && results.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: results.slice(0, 10).map((sit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: `/annonces/${sit.id}`,
							className: "block rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-foreground",
								children: sit.title || "Garde à pourvoir"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									formatDate(sit.start_date),
									" au ",
									formatDate(sit.end_date),
									", à environ",
									" ",
									sit.distance_km,
									" km"
								]
							})]
						}) }, sit.id))
					}),
					!searching && !resultsError && results && results.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground leading-relaxed",
							children: "Aucune garde n'est ouverte dans votre rayon pour l'instant. Cela bouge vite : créez une alerte sur votre zone, nous vous prévenons dès qu'une garde s'ouvre, sans engagement."
						}), alertCreated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-primary",
							children: "Votre alerte est active sur cette zone."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: handleCreateAlert,
							disabled: creatingAlert,
							children: creatingAlert ? "Création en cours" : "Créer une alerte sur ma zone"
						})]
					})
				]
			})
		]
	})] });
};
//#endregion
export { MonSecteur as default };
