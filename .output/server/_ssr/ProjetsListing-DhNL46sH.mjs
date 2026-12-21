import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as SECTION_OG_IMAGES, r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { i as lavisProps, r as isLookOn } from "./lookPreview-BVTqDLEb.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n } from "./react-DN1aXhBb.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as CircleAlert } from "../_libs/lucide-react36.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as PageBreadcrumb } from "./PageBreadcrumb-C5YFlIe1.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { r as reportError } from "./errorLogger-Da5MGSie.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as useIsMobile } from "./use-mobile-BHjt32rF.mjs";
import { t as LookMaybeFold } from "./LookMaybeFold-DVFgf43M.mjs";
import { i as spot_poules_160_default, n as spot_bricolage_160_default, r as spot_jardin_160_default, t as spot_bienetre_160_default } from "./spot-bienetre-160-Da7fTQfJ.mjs";
import { t as spot_verger_160_default } from "./spot-verger-160-Dr1y6s5a.mjs";
import { t as spot_courses_160_default } from "./spot-courses-160-BInAOgeP.mjs";
import { c as projetsHubSeo } from "./projetSeo-DtjZ3kr2.mjs";
import { n as faqPageJsonLd } from "./associationFaq-MQ5AbNEF.mjs";
import { r as haversineDistance, t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { g as projetNatureLabel, h as projetMetaLine } from "./projets-DqC7OmqL.mjs";
import { t as HUB_ARTICLES } from "./hubArticles-BswAN4tt.mjs";
import { a as HubBody, c as HubSettingsLine, i as HubArticles, l as HubStat, n as HUB_SHELL, o as HubHeader, r as HUB_TABS, s as HubIdeas, t as EntraideSortiesTabs, u as HubWhy } from "./EntraideSortiesTabs-BPf1jKjr.mjs";
import { n as isIndexableProjetMission } from "./missionSeo-Behvb6re.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProjetsListing-DhNL46sH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot SORT12 : un chantier dans la liste de son onglet, même carte que les
* besoins d'entraide et les sorties (vignette, étiquette, titre, jour et lieu).
*/
var ProjetRow = ({ projet }) => {
	const photo = projet.cover_photo_url || projet.photos?.find(Boolean) || null;
	const nature = projetNatureLabel(projet.nature_projet) || "Chantier";
	const meta = projetMetaLine(projet.date_needed, projet.end_date, projet.duration_estimate, projet.mois_accueil);
	const km = typeof projet.distance === "number" ? projet.distance < 1 ? "à moins de 1 km" : `à ${Math.round(projet.distance)} km` : null;
	const place = [projet.city, km].filter(Boolean).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "relative flex gap-3.5 rounded-2xl border border-border bg-card p-3.5",
		"data-testid": "projet-row",
		children: [photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: storageImageUrl(photo, {
				width: 168,
				height: 168
			}),
			alt: "",
			width: 84,
			height: 84,
			loading: "lazy",
			decoding: "async",
			className: "h-[84px] w-[84px] shrink-0 rounded-xl object-cover"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: spot_jardin_160_default,
			alt: "",
			width: 84,
			height: 84,
			loading: "lazy",
			decoding: "async",
			className: "h-[84px] w-[84px] shrink-0 object-contain"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col gap-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "self-start rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary",
					"data-testid": "projet-nature-badge",
					children: nature
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-body text-[17px] font-semibold leading-snug",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/projets/${projet.slug || projet.id}`,
						className: "text-foreground no-underline hover:underline after:absolute after:inset-0",
						children: projet.title
					})
				}),
				(meta || place) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-snug text-muted-foreground",
					children: [meta, place].filter(Boolean).join(" · ")
				})
			]
		})]
	});
};
i18n.addResourceBundle("fr", "common", JSON.parse("{\"entraide\":{\"help_requested\":\"Coups de main demandés\",\"help_offered\":\"Coups de main proposés\"}}"), true, true);
/**
* Filtre proximité pour EntraideHub.
* - Persistance code postal + rayon dans localStorage.
* - Pré-remplit depuis `profiles.postal_code` si l'utilisateur est connecté.
* - Géocode le CP origine et le CP (ou ville) de chaque mission via le
*   cache mémoire de `geocodeCity`. Aucun round-trip inutile.
*/
var LS_POSTAL = "entraide.postal";
var LS_RADIUS = "entraide.radius";
var RADIUS_OPTIONS = [
	15,
	30,
	50,
	100
];
var isValidFrPostal = (v) => /^\d{5}$/.test(v.trim());
var readLS = (key) => {
	try {
		return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
	} catch {
		return null;
	}
};
var writeLS = (key, value) => {
	try {
		if (typeof window === "undefined") return;
		if (value === null) window.localStorage.removeItem(key);
		else window.localStorage.setItem(key, value);
	} catch {}
};
function useMissionDistance(missions, options) {
	const keyPostal = options?.storageKeys?.postal ?? LS_POSTAL;
	const keyRadius = options?.storageKeys?.radius ?? LS_RADIUS;
	const allowedRadius = options?.radiusOptions ?? RADIUS_OPTIONS;
	const fallbackRadius = options?.defaultRadius ?? 30;
	const useCoords = options?.useCoords === true;
	const [postal, setPostalState] = (0, import_react.useState)(() => readLS(keyPostal) || "");
	const [radius, setRadiusState] = (0, import_react.useState)(() => {
		const raw = readLS(keyRadius);
		const n = raw ? Number(raw) : NaN;
		return allowedRadius.includes(n) ? n : fallbackRadius;
	});
	const [origin, setOrigin] = (0, import_react.useState)(null);
	const [originError, setOriginError] = (0, import_react.useState)(false);
	const [distanceMap, setDistanceMap] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const [resolving, setResolving] = (0, import_react.useState)(false);
	const [computing, setComputing] = (0, import_react.useState)(false);
	const [prefilled, setPrefilled] = (0, import_react.useState)(false);
	/**
	* Limitation au rayon : inactive par défaut. La position sert au tri par
	* proximité, jamais à masquer des missions. Le membre active la limitation
	* explicitement, pour ne jamais ouvrir l'entraide sur une page vide.
	*/
	const [filterEnabled, setFilterEnabled] = (0, import_react.useState)(false);
	const setPostal = (0, import_react.useCallback)((v) => {
		const clean = v.trim();
		setPostalState(clean);
		writeLS(keyPostal, clean || null);
	}, [keyPostal]);
	const setRadius = (0, import_react.useCallback)((v) => {
		setRadiusState(v);
		writeLS(keyRadius, String(v));
	}, [keyRadius]);
	(0, import_react.useEffect)(() => {
		if (prefilled || postal) return;
		let cancelled = false;
		(async () => {
			const auth = { user: (await supabase.auth.getSession()).data.session?.user ?? null };
			if (!auth.user) return;
			const { data: p } = await fetchMyProfile(auth.user.id);
			if (cancelled) return;
			const cp = (p?.postal_code || "").trim();
			if (isValidFrPostal(cp)) setPostal(cp);
			setPrefilled(true);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		prefilled,
		postal,
		setPostal
	]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!isValidFrPostal(postal)) {
			setOrigin(null);
			setOriginError(false);
			return;
		}
		setResolving(true);
		setOriginError(false);
		(async () => {
			const res = await geocodeCity(postal, "France");
			if (cancelled) return;
			if (res) {
				setOrigin({
					lat: res.lat,
					lng: res.lng
				});
				setOriginError(false);
			} else {
				setOrigin(null);
				setOriginError(true);
			}
			setResolving(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [postal]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!origin) {
			setDistanceMap(/* @__PURE__ */ new Map());
			setComputing(false);
			return;
		}
		if (missions.length === 0) {
			setDistanceMap(/* @__PURE__ */ new Map());
			setComputing(false);
			return;
		}
		setComputing(true);
		(async () => {
			const results = await Promise.all(missions.map(async (m) => {
				if (useCoords && typeof m.latitude === "number" && typeof m.longitude === "number") return [m.id, haversineDistance(origin.lat, origin.lng, m.latitude, m.longitude)];
				const key = (m.postal_code && isValidFrPostal(m.postal_code) ? m.postal_code : m.city) || "";
				if (!key) return [m.id, Number.POSITIVE_INFINITY];
				const g = await geocodeCity(key, "France");
				if (!g) return [m.id, Number.POSITIVE_INFINITY];
				return [m.id, haversineDistance(origin.lat, origin.lng, g.lat, g.lng)];
			}));
			if (cancelled) return;
			setDistanceMap(new Map(results));
			setComputing(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [
		origin,
		missions,
		useCoords
	]);
	const useMyLocation = (0, import_react.useCallback)(() => {
		return new Promise((resolve) => {
			if (typeof navigator === "undefined" || !navigator.geolocation) {
				resolve({
					ok: false,
					reason: "unsupported"
				});
				return;
			}
			let settled = false;
			const done = (r) => {
				if (settled) return;
				settled = true;
				resolve(r);
			};
			try {
				navigator.geolocation.getCurrentPosition((pos) => {
					setPostalState("");
					writeLS(keyPostal, null);
					setOrigin({
						lat: pos.coords.latitude,
						lng: pos.coords.longitude
					});
					setOriginError(false);
					done({ ok: true });
				}, (err) => {
					const reason = err.code === err.PERMISSION_DENIED ? "denied" : err.code === err.TIMEOUT ? "timeout" : "unavailable";
					done({
						ok: false,
						reason
					});
				}, {
					enableHighAccuracy: false,
					timeout: 8e3,
					maximumAge: 6e4
				});
			} catch {
				done({
					ok: false,
					reason: "unavailable"
				});
			}
		});
	}, [keyPostal]);
	const active = Boolean(origin);
	const getDistance = (0, import_react.useCallback)((id) => {
		const d = distanceMap.get(id);
		return typeof d === "number" && isFinite(d) ? d : null;
	}, [distanceMap]);
	const hasDistance = (0, import_react.useCallback)((id) => distanceMap.has(id), [distanceMap]);
	return (0, import_react.useMemo)(() => ({
		postal,
		setPostal,
		radius,
		setRadius,
		filterEnabled,
		setFilterEnabled,
		origin,
		active,
		resolving,
		computing,
		originError,
		getDistance,
		hasDistance,
		useMyLocation,
		isValidPostal: isValidFrPostal(postal)
	}), [
		postal,
		setPostal,
		radius,
		setRadius,
		filterEnabled,
		origin,
		active,
		resolving,
		computing,
		originError,
		getDistance,
		hasDistance,
		useMyLocation
	]);
}
var DEFAULT_RADIUS_CHOICES = RADIUS_OPTIONS.map((r) => ({
	value: r,
	label: `${r} km`
}));
var GEO_ERROR_MESSAGES = {
	denied: "Localisation refusée. Autorisez l'accès dans les réglages de votre navigateur ou saisissez votre code postal.",
	timeout: "La localisation a pris trop de temps. Réessayez ou saisissez votre code postal.",
	unavailable: "Position indisponible pour le moment. Saisissez votre code postal pour continuer.",
	unsupported: "Votre navigateur ne prend pas en charge la géolocalisation. Saisissez votre code postal."
};
var POSTAL_UNRESOLVED_MSG = "Position introuvable pour ce code postal, réessayez ou utilisez « Ma position ».";
var ProximityFilter = ({ postal, onPostalChange, radius, onRadiusChange, active, resolving, isValidPostal, onUseMyLocation, onClear, originError = false, filterEnabled = false, onFilterEnabledChange, radiusChoices = DEFAULT_RADIUS_CHOICES, radiusAlwaysEnabled = false }) => {
	const [locating, setLocating] = (0, import_react.useState)(false);
	const [geoError, setGeoError] = (0, import_react.useState)(null);
	const showPostalError = postal.length > 0 && !isValidPostal;
	const errorMsg = geoError ? GEO_ERROR_MESSAGES[geoError] : originError && !resolving && !showPostalError ? POSTAL_UNRESOLVED_MSG : null;
	const handleLocate = async () => {
		setLocating(true);
		setGeoError(null);
		const res = await onUseMyLocation();
		setLocating(false);
		if (res.ok === true) {
			toast.success("Position détectée. Tri par proximité activé.");
			return;
		}
		const reason = res.reason;
		setGeoError(reason);
		toast.error(GEO_ERROR_MESSAGES[reason]);
	};
	const handlePostalChange = (v) => {
		if (geoError) setGeoError(null);
		onPostalChange(v);
	};
	const handleClear = () => {
		setGeoError(null);
		onClear();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 flex-wrap",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
						"aria-hidden": "true",
						className: "absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "text",
						inputMode: "numeric",
						pattern: "\\d{5}",
						maxLength: 5,
						value: postal,
						onChange: (e) => handlePostalChange(e.target.value.replace(/\D/g, "").slice(0, 5)),
						placeholder: "Code postal",
						"aria-label": "Votre code postal (5 chiffres)",
						"aria-invalid": showPostalError || void 0,
						"aria-describedby": showPostalError ? "proximity-postal-error" : errorMsg ? "proximity-geo-error" : void 0,
						className: `h-9 w-[148px] pl-8 pr-7 text-xs ${showPostalError ? "border-destructive" : ""}`
					}),
					postal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: handleClear,
						"aria-label": "Effacer le code postal",
						className: "absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: String(radius),
				onValueChange: (v) => onRadiusChange(Number(v)),
				disabled: !active && !radiusAlwaysEnabled,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "h-9 w-auto min-w-[100px] text-xs",
					"aria-label": "Rayon de recherche",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: radiusChoices.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: String(r.value),
					className: "text-xs",
					children: r.label
				}, r.value)) })]
			}),
			active && onFilterEnabledChange && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: filterEnabled,
					onChange: (e) => onFilterEnabledChange(e.target.checked),
					className: "h-3.5 w-3.5 rounded border-border accent-[var(--primary)]"
				}), "Limiter à ce rayon"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				onClick: handleLocate,
				disabled: locating || resolving,
				className: "h-9 text-xs gap-1.5 px-3",
				"aria-label": locating ? "Recherche de votre position en cours" : "Utiliser ma position actuelle",
				"aria-busy": locating || void 0,
				children: [locating || resolving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					className: "h-3.5 w-3.5 animate-spin",
					"aria-hidden": "true"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
					className: "h-3.5 w-3.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: locating ? "Localisation…" : "Ma position" })]
			}),
			showPostalError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: "proximity-postal-error",
				role: "alert",
				className: "text-[11px] text-destructive w-full",
				children: "Code postal invalide (5 chiffres)."
			}),
			!showPostalError && errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				id: "proximity-geo-error",
				role: "alert",
				className: "w-full flex items-start gap-1.5 text-[11px] text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
					className: "h-3.5 w-3.5 mt-px shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "leading-snug",
					children: errorMsg
				})]
			})
		]
	});
};
var ARTICLE_URL = "/actualites/chantier-participatif-projet-collectif-cadre-legal";
var GUIDE_URL = "/actualites/chantier-participatif-low-tech-participer-lancer-projet";
/**
* Un projet participatif se rejoint en se déplaçant, parfois loin : les rayons
* vont donc plus loin que ceux de l'entraide, et « Toute la France » existe.
*/
var PROJET_RADIUS_CHOICES = [
	{
		value: 25,
		label: "25 km"
	},
	{
		value: 50,
		label: "50 km"
	},
	{
		value: 100,
		label: "100 km"
	},
	{
		value: 250,
		label: "250 km"
	},
	{
		value: 500,
		label: "500 km"
	},
	{
		value: Number.POSITIVE_INFINITY,
		label: "Toute la France"
	}
];
var PROJET_RADIUS_VALUES = PROJET_RADIUS_CHOICES.map((c) => c.value);
var PROJET_DEFAULT_RADIUS = 250;
var radiusLabel = (value) => PROJET_RADIUS_CHOICES.find((c) => c.value === value)?.label ?? `${value} km`;
/**
* Lot SORT14 (14/11/2026) : valeur du réglage « Autour de ». Un rayon national
* se lit « toute la France », sans code postal ; sinon « 69005 · 250 km ».
*/
var projetPlaceSummary = (active, postal, radius) => !active || !Number.isFinite(radius) ? "toute la France" : `${postal} · ${radiusLabel(radius)}`;
/** Lot SORT11 : idées de chantier, le formulaire s'ouvre avec le titre et la nature. */
var PROJET_IDEAS = [
	{
		key: "haie",
		label: "Planter une haie",
		image: spot_jardin_160_default,
		nature: "jardin"
	},
	{
		key: "abri",
		label: "Construire un abri",
		image: spot_bricolage_160_default,
		nature: "construction"
	},
	{
		key: "poulailler",
		label: "Monter un poulailler",
		image: spot_poules_160_default,
		nature: "animaux"
	},
	{
		key: "verger",
		label: "Une récolte au verger",
		image: spot_verger_160_default,
		nature: "jardin"
	},
	{
		key: "lieu",
		label: "Remettre un lieu en état",
		image: spot_courses_160_default,
		nature: "renovation"
	},
	{
		key: "fete",
		label: "Préparer une fête de village",
		image: spot_bienetre_160_default,
		nature: "evenement"
	}
];
var LEGAL_GUIDE_URL = "/actualites/chantier-participatif-projet-collectif-cadre-legal";
var PROJETS_FAQ = [
	{
		question: "Qu'est-ce qu'un chantier participatif ?",
		answer: "C'est un chantier ouvert à des personnes qui viennent donner un coup de main et apprendre en faisant, chez un particulier ou dans une association, en échange d'un accueil et d'un savoir-faire transmis."
	},
	{
		question: "Faut-il savoir bricoler pour participer ?",
		answer: "Le savoir-faire se transmet sur place. Chaque projet précise ce que vous y apprendrez et ce qui est attendu des participants."
	},
	{
		question: "Combien coûte la participation ?",
		answer: "Guardiens est gratuit. La personne qui porte le projet précise ce qu'elle propose sur place : repas, hébergement, savoir-faire transmis."
	},
	{
		question: "Qui est responsable en cas d'accident ?",
		answer: "Chez un particulier, la personne qui accueille répond en principe des dommages corporels subis par celles qui viennent l'aider. Vérifiez votre assurance habitation, et lisez notre guide du cadre légal.",
		link: true
	},
	{
		question: "Comment publier un projet ?",
		answer: "Avec le bouton « Publier un projet » : décrivez le lieu, les dates, ce que vous voulez réaliser et ce que vous proposez sur place."
	}
];
var LegalLink = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
	to: LEGAL_GUIDE_URL,
	className: "text-primary underline underline-offset-4",
	children: "notre guide du cadre légal"
});
var ProjetsEditorial = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "mt-12 max-w-3xl space-y-10",
	"aria-label": "Le chantier participatif",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold mb-3 text-foreground",
			children: "Le chantier participatif, en quelques mots"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-base leading-relaxed text-foreground/85",
			children: "Un chantier participatif réunit des personnes qui viennent aider sur un projet concret, un potager, une haie, un abri, un mur en pierre sèche, en échange d'un accueil et d'un savoir-faire transmis. Il se déroule souvent chez un particulier, parfois dans une association. Chacun vient le temps convenu, selon ses envies et ses disponibilités."
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold mb-3 text-foreground",
			children: "Rejoindre un projet"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
			className: "list-decimal pl-6 space-y-2 text-base leading-relaxed text-foreground/85",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Choisissez un projet près de chez vous, ou plus loin si l'aventure vous tente." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Lisez ce qui est proposé sur place : dates, tâches, ce que vous apprendrez, repas ou hébergement." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Écrivez à la personne qui porte le projet pour convenir de votre venue." })
			]
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold mb-3 text-foreground",
			children: "Lancer votre projet"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-base leading-relaxed text-foreground/85",
			children: [
				"Décrivez le lieu, les dates, ce que vous voulez réaliser, le savoir-faire que vous transmettez et ce que vous proposez sur place. Publiez-le environ un mois avant, pour laisser à chacun le temps de s'organiser. Avant de commencer, lisez ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalLink, {}),
				" : assurance, accueil, responsabilités."
			]
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-heading text-2xl font-bold mb-4 text-foreground",
			children: "Questions fréquentes sur les chantiers participatifs"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "space-y-5",
			children: PROJETS_FAQ.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "font-semibold text-foreground mb-1",
				children: item.question
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "text-base leading-relaxed text-foreground/85",
				children: item.link ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					item.answer.replace("notre guide du cadre légal.", ""),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalLink, {}),
					"."
				] }) : item.answer
			})] }, item.question))
		})] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-base leading-relaxed text-foreground/85",
			children: [
				"Pour aller plus loin : ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/actualites/chantier-participatif-low-tech-participer-lancer-projet",
					className: "text-primary underline underline-offset-4",
					children: "participer ou lancer un chantier participatif"
				}),
				", ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					className: "text-primary underline underline-offset-4",
					children: "les coups de main près de chez vous"
				}),
				", ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/associations",
					className: "text-primary underline underline-offset-4",
					children: "les associations et refuges"
				}),
				"."
			]
		})
	]
});
var ProjetsListing = () => {
	const lookPhone = useIsMobile() && isLookOn();
	const navigate = useNavigate$1();
	const pickProjetIdea = (idea) => {
		const nature = PROJET_IDEAS.find((row) => row.key === idea.key)?.nature ?? "autre";
		navigate(`/projets/publier?titre=${encodeURIComponent(idea.label)}&categorie=${nature}`);
	};
	const [placeOpen, setPlaceOpen] = (0, import_react.useState)(false);
	const { isAuthenticated } = useAuth();
	const [sort, setSort] = (0, import_react.useState)("distance");
	const projetsQuery = useQuery({
		queryKey: ["projets-hub"],
		queryFn: async () => {
			const { data, error } = await supabase.from("public_small_missions").select("*").eq("category", "projet").eq("status", "open").order("created_at", { ascending: false }).limit(60);
			if (error) throw error;
			return data || [];
		},
		staleTime: 6e4,
		retry: false
	});
	const projets = (0, import_react.useMemo)(() => projetsQuery.data ?? [], [projetsQuery.data]);
	const loading = projetsQuery.isPending;
	const loadError = projetsQuery.isError;
	(0, import_react.useEffect)(() => {
		if (projetsQuery.error) reportError(projetsQuery.error, {
			component: "ProjetsListing",
			source: "load"
		});
	}, [projetsQuery.error]);
	const proximity = useMissionDistance((0, import_react.useMemo)(() => projets.map((p) => ({
		id: p.id,
		postal_code: p.postal_code ?? null,
		city: p.city ?? null,
		latitude: typeof p.latitude === "number" ? p.latitude : null,
		longitude: typeof p.longitude === "number" ? p.longitude : null
	})), [projets]), {
		storageKeys: {
			postal: "projets.postal",
			radius: "projets.radius"
		},
		radiusOptions: PROJET_RADIUS_VALUES,
		defaultRadius: PROJET_DEFAULT_RADIUS,
		useCoords: true
	});
	const { active, radius, getDistance } = proximity;
	const visibleProjets = (0, import_react.useMemo)(() => {
		const withDistance = projets.map((p) => {
			const d = active ? getDistance(p.id) : null;
			return d == null ? p : {
				...p,
				distance: d
			};
		});
		const inRadius = active && isFinite(radius) ? withDistance.filter((p) => typeof p.distance === "number" && p.distance <= radius) : withDistance;
		if (!active || sort === "recent") return inRadius;
		return [...inRadius].sort((a, b) => {
			return (typeof a.distance === "number" ? a.distance : Number.POSITIVE_INFINITY) - (typeof b.distance === "number" ? b.distance : Number.POSITIVE_INFINITY);
		});
	}, [
		projets,
		active,
		radius,
		getDistance,
		sort
	]);
	const nextRadius = (0, import_react.useMemo)(() => {
		const idx = PROJET_RADIUS_VALUES.indexOf(radius);
		return idx >= 0 && idx < PROJET_RADIUS_VALUES.length - 1 ? PROJET_RADIUS_VALUES[idx + 1] : null;
	}, [radius]);
	const hubSeo = projetsHubSeo({
		loading,
		error: loadError,
		eligibleCount: projets.filter((p) => isIndexableProjetMission(p)).length
	});
	const emptyByRadius = !loading && projets.length > 0 && visibleProjets.length === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Chantiers participatifs et projets à réaliser ensemble | Guardiens",
			description: "Planter une haie, construire un abri : rejoignez un chantier participatif près de chez vous ou publiez votre projet. Guardiens est gratuit.",
			jsonLd: [faqPageJsonLd(PROJETS_FAQ)],
			image: SECTION_OG_IMAGES.projets.url,
			imageAlt: SECTION_OG_IMAGES.projets.alt,
			noindex: hubSeo.noindex,
			ready: hubSeo.ready,
			statusCode: hubSeo.statusCode
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `${HUB_SHELL} pb-24`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageBreadcrumb, { items: [{
						label: "Entraide & sorties",
						href: "/petites-missions"
					}, { label: "Chantiers participatifs" }] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: HUB_TABS,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntraideSortiesTabs, { active: "projets" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubHeader, {
					title: "Chantiers près de chez vous",
					phrase: "Planter une haie, construire un abri, remettre un lieu en état : des projets participatifs à réaliser à plusieurs.",
					phraseShort: "Planter une haie, construire un abri : des projets à réaliser à plusieurs.",
					actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						className: "h-[52px] rounded-2xl text-base sm:h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/projets/publier",
							children: "Proposer un chantier"
						})
					}),
					stat: loading || loadError || projets.length === 0 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubStat, {
						value: projets.length,
						label: projets.length === 1 ? "chantier ouvert" : "chantiers ouverts",
						href: "#projets-resultats"
					}),
					children: !loading && projets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubSettingsLine, {
						summary: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Autour de ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "font-semibold",
							children: projetPlaceSummary(proximity.active, proximity.postal, radius)
						})] }),
						action: placeOpen ? "Fermer" : "Choisir",
						onClick: () => setPlaceOpen((open) => !open),
						expanded: placeOpen
					}), placeOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProximityFilter, {
							postal: proximity.postal,
							onPostalChange: proximity.setPostal,
							radius: proximity.radius,
							onRadiusChange: proximity.setRadius,
							active: proximity.active,
							resolving: proximity.resolving,
							isValidPostal: proximity.isValidPostal,
							onUseMyLocation: proximity.useMyLocation,
							onClear: () => proximity.setPostal(""),
							originError: proximity.originError,
							radiusChoices: PROJET_RADIUS_CHOICES,
							radiusAlwaysEnabled: true
						}), proximity.active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: sort,
							onValueChange: (v) => setSort(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "h-9 w-auto min-w-[140px] text-xs",
								"aria-label": "Ordre d'affichage",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "distance",
								className: "text-xs",
								children: "Plus proches"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "recent",
								className: "text-xs",
								children: "Plus récents"
							})] })]
						})]
					})] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubBody, {
					after: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
						on: lookPhone,
						id: "idees",
						title: "Une idée pour commencer",
						sub: "Une haie, un abri, un potager",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubIdeas, {
							id: "projets-ideas-title",
							ideas: PROJET_IDEAS,
							onPick: pickProjetIdea
						})
					}),
					list: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "projets-resultats",
							className: "mb-5 scroll-mt-24 font-heading text-xl font-semibold text-foreground sm:text-2xl",
							children: "Chantiers ouverts"
						}),
						loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-40",
							"aria-busy": "true"
						}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-[2rem] border border-border bg-muted/50 p-8 md:p-12 max-w-3xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground",
									children: "Les projets n'ont pas pu être chargés"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base leading-relaxed text-foreground/85 mb-6",
									children: "La connexion a échoué. Rechargez la page dans un instant pour voir les projets ouverts."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "rounded-full",
									onClick: () => window.location.reload(),
									children: "Recharger la page"
								})
							]
						}) : emptyByRadius ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-[2rem] border border-border bg-muted/50 p-8 md:p-12 max-w-3xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground",
									children: ["Aucun projet à moins de ", isFinite(radius) ? `${radius} km` : "cette distance"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base leading-relaxed text-foreground/85 mb-6",
									children: "Les projets participatifs se rejoignent souvent de plus loin qu'un coup de main. Élargissez la zone pour voir ce qui se prépare ailleurs."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-4",
									children: [nextRadius !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										className: "rounded-full",
										onClick: () => proximity.setRadius(nextRadius),
										children: ["Élargir à ", radiusLabel(nextRadius)]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/projets/publier",
										className: "text-sm font-medium underline underline-offset-4 text-foreground/80",
										children: "Proposer mon chantier"
									})]
								})
							]
						}) : visibleProjets.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							className: "grid gap-3 md:grid-cols-2",
							"data-testid": "projets-list",
							children: visibleProjets.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjetRow, { projet: p }, p.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-[2rem] border border-border bg-muted/50 p-8 md:p-12 max-w-3xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl md:text-3xl font-bold mb-4 text-foreground",
									children: "Lancez le premier chantier"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base leading-relaxed text-foreground/85 mb-6",
									children: "Une haie à planter, un abri à monter, un verger à remettre en état : décrivez ce que vous voulez réaliser avec d'autres, où et quand."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/projets/publier",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "rounded-full",
											...lookPhone ? lavisProps() : {},
											children: "Proposer mon chantier"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: GUIDE_URL,
										className: "text-sm font-medium underline underline-offset-4 text-foreground/80",
										children: "Lire comment se prépare un projet participatif"
									})]
								})
							]
						}),
						!loading && projets.length > 0 && !lookPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-[52px] rounded-[2rem] border border-border bg-muted/50 p-8 md:p-10 max-w-3xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-2xl font-bold mb-3 text-foreground",
									children: "Vous avez un projet ?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base leading-relaxed text-foreground/85 mb-5",
									children: "Décrivez ce que vous voulez réaliser, où et quand. Le cadre et les précautions sont expliqués dans notre journal."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/projets/publier",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											className: "rounded-full",
											children: "Publier un projet"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: ARTICLE_URL,
										className: "text-sm font-medium underline underline-offset-4 text-foreground/80",
										children: "Lire le cadre d'un chantier participatif"
									})]
								})
							]
						})
					] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LookMaybeFold, {
					on: lookPhone,
					id: "loin",
					title: "Pour aller plus loin",
					sub: `${HUB_ARTICLES.projets.length} articles`,
					last: isAuthenticated,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubWhy, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubArticles, { articles: HUB_ARTICLES.projets })]
				}),
				!isAuthenticated && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookMaybeFold, {
					on: lookPhone,
					id: "chantier",
					title: "Le chantier participatif",
					sub: "En quelques mots, et vos questions",
					last: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjetsEditorial, {})
				})
			]
		})]
	});
};
//#endregion
export { ProjetsListing as default, projetPlaceSummary };
