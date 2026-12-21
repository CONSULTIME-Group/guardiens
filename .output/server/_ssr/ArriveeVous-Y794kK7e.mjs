import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { r as Trans } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth, o as invalidateMyOnboardingStatus, r as fetchMyOwnerProfile, s as invalidateMyProfile } from "./AuthContext-DiC29hUm.mjs";
import { n as computeAffinityResultFull } from "./affinityScore-BKfYB9ND.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PostalCodeCityFields } from "./PostalCodeCityFields-BJsEPaHh.mjs";
import { n as haversineDistance } from "./geo-nnMrLDGW.mjs";
import { t as Switch } from "./switch-JMM3RlDN.mjs";
import { t as avatarImageUrl } from "./storageImage-nyidlxFN.mjs";
import { f as fetchOpenPublishedSits } from "./dashboardShared-Bv48JA4P.mjs";
import { n as computeSitterCompletion } from "./profileCompletion-N2kb8Hz2.mjs";
import { u as requestInstall } from "./pwa-install-CRaQ23e4.mjs";
import { n as usePwaInstall } from "./usePwaInstall-BKXzGDYq.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { i as tripsColumns, r as tripsAnswerOf, t as TRIPS_OPTIONS } from "./trips-BAJy0u1J.mjs";
import { a as INTEREST_OPTIONS, o as LANGUAGE_OPTIONS, s as LIFE_PACE_OPTIONS } from "./profileMatchingOptions-CXbqum9C.mjs";
import { A as pickNearbyNeeds, B as useArrivalT, C as arrivalUrl, E as helpOfferPhrase, F as stepsToReach, I as toggleAnimals, L as trackArrival, M as readCarry, N as resolveProximity, O as n1Mode, P as safeNext, T as canSkipP1, V as useArrivalViewed, _ as afterG4, a as ARRIVAL_SITTER_TYPE_OPTIONS, c as Eyebrow, d as N1_PENDING_KEY, g as afterG3, h as afterG1, i as ARRIVAL_SITTER_LANGUAGES, k as pickFirstSteps, l as Gouache, m as SingleChoice, o as ARRIVAL_WORK_OPTIONS, p as SaveError, s as ArrivalShell, t as ARRIVAL_ANIMALS, u as MultiChoice, v as afterN1, w as canSkipG1, z as uploadAvatar } from "./ArrivalUI-CzfNv9UU.mjs";
import { t as buildAffinityWrites } from "./affinityOnboardingWrites-BRtNLmMZ.mjs";
import { n as initialLanguages, r as markArrivalOnboardingDone } from "./ArriveeAffinites-CMt_jdma.mjs";
import { a as getPushConfig, d as pushSupport, i as enablePush, s as hasLocalPushSubscription, u as postponePushOffer } from "./web-push-Bn_dKZg9.mjs";
import { n as MISSION_SPOT_SMALL, r as missionSpotKey } from "./missionSpotImages-DHsaz7MO.mjs";
import { n as publicProfilesLoader } from "./batchedReads-v9C0NTb0.mjs";
import { t as hasMoneyMention } from "./missionContentGuards-BNy0rHHo.mjs";
import { n as deriveCategoriesFromCompetences, t as SKILL_CATEGORIES } from "./categories-D1okexcP.mjs";
import { a as isHomeworkSkill } from "./missionHomework-BoU0SemB.mjs";
import { t as departmentCodeFromPostal } from "./postalDepartment-FRyuJImT.mjs";
import { n as isPostalCodeValidForCountry } from "./setupState-BmaySt3f.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ArriveeVous-Y794kK7e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot PAYS1 : sous le code postal du mode « hors de France », quand la saisie
* désigne une commune française. Le bouton repasse en mode France avec la
* commune et le code postal officiels.
*/
var FrenchPlaceHint = ({ match, onLiveInFrance }) => {
	if (!match) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"data-testid": "french-place-hint",
		className: "space-y-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-foreground",
			children: [
				match.postalCode,
				" ",
				match.city,
				" est en France. Vous vivez en France ?"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground",
			onClick: () => onLiveInFrance(match),
			children: "Oui, je vis en France"
		})]
	});
};
var norm = (v) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/(^| )st(e?)( |$)/g, " saint$2 ").replace(/\s+/g, " ").trim();
/**
* La ville saisie est-elle une commune du code postal ? Accents, casse, tirets
* et « St » ignorés ; « Lyon 3e », « Paris 15 », « Marseille 13e arrondissement »
* acceptés pour la commune « Lyon », « Paris », « Marseille ».
*/
function cityMatchesCommunes(city, communes) {
	const c = norm(city);
	if (!c) return false;
	return communes.some((nom) => {
		const n = norm(nom);
		if (!n) return false;
		if (n === c) return true;
		return c.startsWith(n + " ") && /^(\d+( ?(e|er|eme))?( arrondissement)?|cedex.*)$/.test(c.slice(n.length + 1));
	});
}
/**
* Lot PAYS1 (24/11/2026) : un membre qui choisit « Je vis hors de France »
* puis saisit une ville et un code postal français est un résident en France
* rangé dans un autre pays (Ecully en Belgique, Rezé au Royaume-Uni). Module
* pur : décide, à partir des réponses de geo.api.gouv.fr, si le lieu saisi
* désigne une commune française. Complète le lot G2, qui retire après coup
* le point d'un tel profil et l'avertit sur son profil : ici, la saisie se
* corrige dès l'inscription. La ville doit correspondre : un code étranger
* à 5 chiffres (Huesca 22005, Barika 06400) ne déclenche rien.
*/
/** Minuscules, sans accents ni ponctuation, « Saint » et « St » confondus. */
function placeKey(s) {
	return (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").replace(/[^a-z0-9]/g, "");
}
var isFrenchPostalShape = (postalCode) => /^\d{5}$/.test((postalCode ?? "").trim());
/** Département à chercher pour un code postal métropolitain ; null pour l'outre-mer et la Corse. */
function departmentPrefix(postalCode) {
	const p = postalCode.trim();
	if (!isFrenchPostalShape(p) || p.startsWith("20") || p.startsWith("97") || p.startsWith("98")) return null;
	return p.slice(0, 2);
}
/**
* Commune française désignée par la saisie, ou null. `byPostal` : communes du
* code postal saisi ; `byName` : communes du département du code qui portent
* ce nom (pour un code inexact comme 69000 à Écully).
*/
function matchFrenchPlace(city, postalCode, byPostal, byName = []) {
	const key = placeKey(city);
	const code = postalCode.trim();
	if (key.length < 2 || !isFrenchPostalShape(code)) return null;
	const same = (c) => placeKey(c.nom) === key || cityMatchesCommunes(city, [c.nom]);
	const direct = byPostal.find(same);
	if (direct) return {
		city: direct.nom,
		postalCode: code
	};
	const named = byName.find(same);
	if (named) {
		const codes = named.codesPostaux ?? [];
		return {
			city: named.nom,
			postalCode: codes.includes(code) ? code : codes[0] ?? code
		};
	}
	return null;
}
var API = "https://geo.api.gouv.fr/communes";
async function communes(params, signal) {
	const res = await fetch(`${API}?${new URLSearchParams({
		...params,
		fields: "nom,codesPostaux"
	})}`, { signal });
	if (!res.ok) return [];
	const data = await res.json();
	return Array.isArray(data) ? data : [];
}
/**
* Lot PAYS1 : en mode « hors de France », dit si la ville et le code postal
* saisis désignent une commune française. Lecture après 400 ms de pause,
* la précédente annulée ; en échec, rien n'est proposé.
*/
function useFrenchPlaceHint(active, city, postalCode) {
	const [match, setMatch] = (0, import_react.useState)(null);
	const code = postalCode.trim();
	const key = placeKey(city);
	(0, import_react.useEffect)(() => {
		setMatch(null);
		if (!active || key.length < 2 || !isFrenchPostalShape(code)) return;
		const ctrl = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const byPostal = await communes({ codePostal: code }, ctrl.signal);
				let found = matchFrenchPlace(city, code, byPostal);
				const dep = departmentPrefix(code);
				if (!found && dep) found = matchFrenchPlace(city, code, [], await communes({
					nom: city.trim(),
					codeDepartement: dep
				}, ctrl.signal));
				if (!ctrl.signal.aborted) setMatch(found);
			} catch {}
		}, 400);
		return () => {
			clearTimeout(timer);
			ctrl.abort();
		};
	}, [
		active,
		key,
		code
	]);
	return match;
}
/**
* G1, Faisons connaissance (lot 2), variante gardien et entraide.
* Prénom, commune, photo facultative. Aucune question de logement.
*/
var maisonSeule$1 = new URL("../../assets/aquarelles/arrivee-bonjour-360.webp", import.meta.url).href;
/** Écritures de G1, pures et testables. */
function buildG1Writes(i) {
	const country = i.country || "FR";
	const profile = {
		first_name: i.firstName.trim(),
		postal_code: i.postalCode.trim(),
		city: i.city.trim(),
		country,
		onboarding_minimal_completed: true
	};
	if (i.arrivalIntent) profile.arrival_intent = i.arrivalIntent;
	if (country === "FR") profile.departement_code = departmentCodeFromPostal(i.postalCode);
	return profile;
}
var ArriveeVousGardien = () => {
	const t = useArrivalT();
	const { user, refreshProfile } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const carry = readCarry(params);
	const entraide = carry.flow === "entraide";
	const nextUrl = afterG1(carry);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("FR");
	const [avatar, setAvatar] = (0, import_react.useState)("");
	const [intentMissing, setIntentMissing] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const [{ data: p }, { data: auth }] = await Promise.all([fetchMyProfile(user.id, { fresh: true }), supabase.auth.getUser()]);
			if (cancelled) return;
			const prof = p ?? {};
			setIntentMissing(!prof.arrival_intent);
			if (canSkipG1({
				firstName: prof.first_name,
				city: prof.city
			})) {
				navigate(nextUrl, { replace: true });
				return;
			}
			const meta = auth?.user?.user_metadata ?? {};
			const metaName = meta.given_name || meta.first_name || (meta.full_name || meta.name || "").split(" ")[0] || "";
			setFirstName(prof.first_name || metaName);
			setPostalCode(prof.postal_code || "");
			setCity(prof.city || "");
			setCountry(prof.country || "FR");
			setAvatar(prof.avatar_url || "");
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	useArrivalViewed("G1", !loading);
	const valid = firstName.trim().length >= 2 && city.trim().length > 0 && !!country && isPostalCodeValidForCountry(postalCode, country);
	const onFile = async (f) => {
		if (!f || !user) return;
		setUploading(true);
		setFailed(false);
		try {
			setAvatar(await uploadAvatar(user.id, f));
		} catch {
			setFailed(true);
		}
		setUploading(false);
	};
	const save = async () => {
		if (!user || !valid) return;
		setSaving(true);
		setFailed(false);
		const { error } = await supabase.from("profiles").update(buildG1Writes({
			firstName,
			postalCode,
			city,
			country,
			arrivalIntent: intentMissing ? entraide ? "entraide" : "sitter" : null
		})).eq("id", user.id);
		if (error) {
			setSaving(false);
			setFailed(true);
			return;
		}
		if (entraide) await markArrivalOnboardingDone(user.id, "G1", user.role);
		await invalidateMyOnboardingStatus(user.id);
		trackArrival("completed", "G1");
		Promise.resolve(refreshProfile?.()).catch(() => {});
		navigate(nextUrl);
	};
	const frenchMatch = useFrenchPlaceHint(country !== "FR", city, postalCode);
	if (!user || loading) return null;
	const abroad = country !== "FR";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t(entraide ? "arrival.g1.header_entraide" : "arrival.g1.header_sitter"),
		sitterStep: {
			current: "you",
			entraide
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: maisonSeule$1,
				size: 170
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.p1.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t("arrival.p1.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.g1.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "arrival-firstname",
					children: t("arrival.p1.name_label")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "arrival-firstname",
					className: "arrival-field",
					value: firstName,
					autoComplete: "given-name",
					onChange: (e) => setFirstName(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: t("arrival.g1.where_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
						city,
						postalCode,
						country,
						cityLabel: t("arrival.p1.city"),
						postalLabel: t("arrival.p1.postal"),
						inputClassName: "arrival-field rounded-lg",
						abroadLabel: t("arrival.g1.abroad"),
						franceLabel: t("arrival.g1.in_france"),
						onChange: (v) => {
							if (v.city !== void 0) setCity(v.city);
							if (v.postal_code !== void 0) setPostalCode(v.postal_code);
							if (v.country !== void 0) setCountry(v.country ?? "");
						}
					}),
					abroad && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "arrival-postal-abroad",
								children: t("arrival.p1.postal")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "arrival-postal-abroad",
								className: "arrival-field",
								value: postalCode,
								maxLength: 12,
								autoComplete: "postal-code",
								onChange: (e) => setPostalCode(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrenchPlaceHint, {
								match: frenchMatch,
								onLiveInFrance: (m) => {
									setCountry("FR");
									setCity(m.city);
									setPostalCode(m.postalCode);
								}
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: t("arrival.g1.photo_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: t("arrival.g1.photo_help")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [
							avatar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: avatarImageUrl(avatar, 64),
								alt: "",
								className: "h-16 w-16 rounded-full object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "arrival-choice",
								disabled: uploading,
								onClick: () => fileRef.current?.click(),
								children: uploading ? t("arrival.g1.photo_sending") : avatar ? t("arrival.g1.photo_change") : t("arrival.g1.photo_add")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileRef,
								type: "file",
								accept: "image/*",
								className: "hidden",
								"data-testid": "g1-avatar",
								onChange: (e) => onFile(e.target.files?.[0])
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: save,
				disabled: !valid || saving || uploading,
				children: t("arrival.continue")
			})
		]
	});
};
/**
* G2, Vos affinités pour garder (lot 2). Pré-rempli depuis la base, écrit par
* buildAffinityWrites : seules les colonnes renseignées partent.
*/
/** Écritures de G2 (sitter_profiles seulement). */
function buildG2Writes(i) {
	const role = i.role ?? null;
	return buildAffinityWrites({
		userId: i.userId,
		currentRole: role,
		chosenRole: role ?? "sitter",
		needsPostal: false,
		postalCode: "",
		departementCode: null,
		showSitterBlock: true,
		showOwnerBlock: false,
		animalTypes: i.animals,
		workDuringSit: i.work,
		sitterType: i.sitterType,
		hasVehicle: i.vehicle,
		hasLicense: i.license ?? null,
		presenceExpected: "",
		preferredSitterTypes: [],
		homeAmbiance: [],
		lifePace: "",
		interests: [],
		languages: []
	}).sitter;
}
var ArriveeGarder = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const carry = readCarry(params);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [animals, setAnimals] = (0, import_react.useState)([]);
	const [work, setWork] = (0, import_react.useState)("");
	const [sitterType, setSitterType] = (0, import_react.useState)("");
	const [trips, setTrips] = (0, import_react.useState)({
		has_license: null,
		has_vehicle: null
	});
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		fetchMySitterProfile(user.id, { fresh: true }).then(({ data }) => {
			if (cancelled) return;
			const sp = data ?? {};
			setAnimals(Array.isArray(sp.animal_types) ? sp.animal_types : []);
			setWork(sp.work_during_sit || "");
			setSitterType(sp.sitter_type || "");
			setTrips({
				has_license: typeof sp.has_license === "boolean" ? sp.has_license : null,
				has_vehicle: typeof sp.has_vehicle === "boolean" ? sp.has_vehicle : null
			});
			setLoading(false);
		}).catch(() => {
			if (!cancelled) setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [user]);
	useArrivalViewed("G2", !loading);
	const valid = animals.length > 0 && !!work && !!sitterType;
	const save = async () => {
		if (!user || !valid) return;
		setSaving(true);
		setFailed(false);
		const row = buildG2Writes({
			userId: user.id,
			role: user.role ?? null,
			animals,
			work,
			sitterType,
			vehicle: trips.has_vehicle,
			license: trips.has_license
		});
		if (row) {
			const { error } = await supabase.from("sitter_profiles").upsert(row, { onConflict: "user_id" });
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
		}
		await invalidateMyOnboardingStatus(user.id);
		trackArrival("completed", "G2");
		navigate(arrivalUrl("/arrivee/vous-connaitre", carry));
	};
	if (!user || loading) return null;
	const name = user.firstName;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.g2.header"),
		sitterStep: { current: "affinities" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.g2.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: name ? t("arrival.g2.title", { name }) : t("arrival.g2.title_noname")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.g2.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
				className: "arrival-card p-4 space-y-3",
				"aria-label": t("arrival.g2.example"),
				"data-testid": "g2-example",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
						className: "arrival-eyebrow",
						children: t("arrival.g2.example")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[color:var(--arrival-green)] leading-none",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg font-semibold",
								children: t("arrival.g2.example_score")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-muted-foreground",
								children: t("arrival.g2.example_label")
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: t("arrival.g2.example_title")
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-[color:var(--arrival-field)] px-3 py-1",
							children: t("arrival.g2.example_chip1")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-[color:var(--arrival-field)] px-3 py-1",
							children: t("arrival.g2.example_chip2")
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-3 text-sm",
				children: [
					t("arrival.g2.point1"),
					t("arrival.g2.point2"),
					t("arrival.g2.point3")
				].map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card font-semibold",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p })]
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
				label: t("arrival.g2.animals"),
				value: animals,
				onChange: (v) => setAnimals(toggleAnimals(animals, v)),
				options: ARRIVAL_ANIMALS.map((a) => ({
					value: a,
					label: a
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
				id: "g2-work",
				label: t("arrival.g2.work"),
				value: work,
				onChange: setWork,
				options: ARRIVAL_WORK_OPTIONS
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
				id: "g2-type",
				label: t("arrival.g2.type"),
				value: sitterType,
				onChange: setSitterType,
				options: ARRIVAL_SITTER_TYPE_OPTIONS
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
					id: "g2-vehicle",
					label: t("arrival.g2.vehicle"),
					value: tripsAnswerOf(trips) ?? "",
					onChange: (v) => setTrips(tripsColumns(v || null)),
					options: TRIPS_OPTIONS
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: t("arrival.g2.vehicle_help")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: save,
				disabled: !valid || saving,
				children: t("arrival.continue")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => navigate(-1),
					children: t("arrival.back")
				})
			})
		]
	});
};
/**
* G3, Vos affinités, vous connaître (lot 2) : rythme de vie, langues,
* centres d'intérêt. Écrit dans sitter_profiles par buildAffinityWrites.
*/
var spotBienEtre = new URL("../../assets/aquarelles/arrivee-rythme-360.webp", import.meta.url).href;
var VISIBLE_INTERESTS = 8;
function buildG3Writes(i) {
	const role = i.role ?? null;
	return buildAffinityWrites({
		userId: i.userId,
		currentRole: role,
		chosenRole: role ?? "sitter",
		needsPostal: false,
		postalCode: "",
		departementCode: null,
		showSitterBlock: true,
		showOwnerBlock: false,
		animalTypes: [],
		workDuringSit: "",
		sitterType: "",
		presenceExpected: "",
		preferredSitterTypes: [],
		homeAmbiance: [],
		lifePace: i.pace,
		interests: i.interests,
		languages: i.languages
	}).sitter;
}
var ArriveeVousConnaitre = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const carry = readCarry(params);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [pace, setPace] = (0, import_react.useState)("");
	const [languages, setLanguages] = (0, import_react.useState)(["Français"]);
	const [interests, setInterests] = (0, import_react.useState)([]);
	const [moreLang, setMoreLang] = (0, import_react.useState)(false);
	const [allInterests, setAllInterests] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		fetchMySitterProfile(user.id, { fresh: true }).then(({ data }) => {
			if (cancelled) return;
			const sp = data ?? {};
			setPace(sp.life_pace || "");
			const langs = initialLanguages(sp.languages);
			setLanguages(langs);
			setMoreLang(langs.some((l) => !ARRIVAL_SITTER_LANGUAGES.includes(l)));
			const ints = Array.isArray(sp.interests) ? sp.interests : [];
			setInterests(ints);
			setAllInterests(ints.some((x) => !INTEREST_OPTIONS.slice(0, VISIBLE_INTERESTS).includes(x)));
			setLoading(false);
		}).catch(() => {
			if (!cancelled) setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [user]);
	useArrivalViewed("G3", !loading);
	const valid = !!pace && languages.length > 0;
	const save = async () => {
		if (!user || !valid) return;
		setSaving(true);
		setFailed(false);
		const row = buildG3Writes({
			userId: user.id,
			role: user.role ?? null,
			pace,
			languages,
			interests
		});
		if (row) {
			const { error } = await supabase.from("sitter_profiles").upsert(row, { onConflict: "user_id" });
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
		}
		if (carry.flow !== "owner") await markArrivalOnboardingDone(user.id, "G3", user.role);
		await invalidateMyOnboardingStatus(user.id);
		trackArrival("completed", "G3");
		navigate(afterG3(carry));
	};
	if (!user || loading) return null;
	const langOptions = (moreLang ? LANGUAGE_OPTIONS : ARRIVAL_SITTER_LANGUAGES).map((l) => ({
		value: l,
		label: l
	}));
	const interestOptions = (allInterests ? INTEREST_OPTIONS : INTEREST_OPTIONS.slice(0, VISIBLE_INTERESTS)).map((l) => ({
		value: l,
		label: l
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.g3.header"),
		sitterStep: { current: "affinities" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: spotBienEtre,
				size: 150
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.g3.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t("arrival.g3.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.g3.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: "g3-pace-label",
					className: "text-sm font-medium",
					children: t("arrival.g3.pace")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "radiogroup",
					"aria-labelledby": "g3-pace-label",
					className: "grid grid-cols-3 gap-2",
					children: LIFE_PACE_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "radio",
						"aria-checked": pace === o.value,
						className: "arrival-card p-3 text-center",
						onClick: () => setPace(o.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: o.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground",
							children: t(`arrival.g3.pace_sub.${o.value}`)
						})]
					}, o.value))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
					label: t("arrival.g3.languages"),
					value: languages,
					onChange: setLanguages,
					options: langOptions
				}), !moreLang && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => setMoreLang(true),
					children: t("arrival.g3.more_languages")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
					label: t("arrival.g3.interests"),
					value: interests,
					onChange: setInterests,
					options: interestOptions
				}), !allInterests && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => setAllInterests(true),
					children: t("arrival.g3.see_all", { count: INTEREST_OPTIONS.length })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: save,
				disabled: !valid || saving,
				children: t("arrival.continue")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => navigate(-1),
					children: t("arrival.back")
				})
			})
		]
	});
};
/**
* G4, Savoir-faire (lot 2, facultatif ; corrigé au lot E1 le 11/10/2026).
* Les savoir-faire vivent dans le profil du rôle (sitter_profiles et/ou
* owner_profiles.competences, 10 au plus), les catégories dérivées et la
* disponibilité dans profiles, la phrase libre dans profiles.helps_with
* (200 caractères au plus). Un savoir-faire ou une phrase rend disponible
* pour l'entraide.
* Lot G-ENT1 (01/11/2026) : interrupteur visible « Je veux bien qu'on me
* demande un coup de main », activé par défaut. C'est lui qui écrit
* available_for_help au clic sur Continuer, savoir-faire choisis ou non.
*/
var spotJardin = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;
/** Écritures de G4, pures : rien n'est écrit si rien n'est renseigné. */
function buildG4Writes(i) {
	const competences = Array.from(new Set(i.competences.map((c) => c.trim()).filter(Boolean))).slice(0, 10);
	const phrase = i.helpsWith.trim().slice(0, 200);
	const explicit = typeof i.available === "boolean";
	if (!explicit && !competences.length && !phrase) return null;
	const available = explicit ? i.available : true;
	const profile = { available_for_help: available };
	let sitter = null;
	let owner = null;
	if (competences.length) {
		profile.skill_categories = deriveCategoriesFromCompetences(competences);
		if (i.role !== "owner") sitter = {
			user_id: i.userId,
			competences
		};
		if (i.role === "owner" || i.role === "both") owner = {
			user_id: i.userId,
			competences,
			competences_disponible: available
		};
	}
	if (phrase) profile.helps_with = phrase;
	return {
		profile,
		sitter,
		owner
	};
}
var ArriveeSavoirFaire = () => {
	const t = useArrivalT();
	const { user, refreshProfile } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const carry = readCarry(params);
	const nextUrl = afterG4(carry);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [competences, setCompetences] = (0, import_react.useState)([]);
	const [helpsWith, setHelpsWith] = (0, import_react.useState)("");
	const [available, setAvailable] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [moneyError, setMoneyError] = (0, import_react.useState)(false);
	const [atMax, setAtMax] = (0, import_react.useState)(false);
	const choose = (next) => {
		setAtMax(next.length > 10);
		setCompetences(next.slice(0, 10));
	};
	const role = user?.role ?? (carry.flow === "owner" ? "owner" : "sitter");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		const none = Promise.resolve({ data: null });
		Promise.all([
			fetchMyProfile(user.id, { fresh: true }),
			role === "owner" ? none : fetchMySitterProfile(user.id, { fresh: true }),
			role === "sitter" ? none : fetchMyOwnerProfile(user.id, { fresh: true })
		]).then(([me, sitter, owner]) => {
			if (cancelled) return;
			const p = me.data ?? {};
			const list = (row) => {
				const c = row?.competences;
				return Array.isArray(c) ? c : [];
			};
			setCompetences(Array.from(/* @__PURE__ */ new Set([...list(sitter.data), ...list(owner.data)])).slice(0, 10));
			setHelpsWith(p.helps_with || "");
			if (p.available_for_help === false && (p.helps_with || list(sitter.data).length || list(owner.data).length)) setAvailable(false);
			setLoading(false);
		}).catch(() => {
			if (!cancelled) setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [user, role]);
	useArrivalViewed("G4", !loading);
	const save = async () => {
		if (!user) return;
		setSaving(true);
		setFailed(false);
		setMoneyError(false);
		if (helpsWith.trim() && hasMoneyMention(helpsWith)) {
			setSaving(false);
			setMoneyError(true);
			return;
		}
		const writes = buildG4Writes({
			userId: user.id,
			role,
			competences,
			helpsWith,
			available
		});
		if (writes) {
			if (writes.sitter) {
				const { error } = await supabase.from("sitter_profiles").upsert(writes.sitter, { onConflict: "user_id" });
				if (error) {
					setSaving(false);
					setFailed(true);
					return;
				}
			}
			if (writes.owner) {
				const { error } = await supabase.from("owner_profiles").upsert(writes.owner, { onConflict: "user_id" });
				if (error) {
					setSaving(false);
					setFailed(true);
					return;
				}
			}
			const { error } = await supabase.from("profiles").update(writes.profile).eq("id", user.id);
			if (error) {
				setSaving(false);
				setFailed(true);
				return;
			}
			invalidateMyProfile(user.id);
			invalidateMyProfile(user.id, "my-sitter-profile");
			invalidateMyProfile(user.id, "my-owner-profile");
		}
		trackArrival("completed", "G4");
		Promise.resolve(refreshProfile?.()).catch(() => {});
		navigate(nextUrl);
	};
	if (!user || loading) return null;
	const sitter = carry.flow === "sitter";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.g4.header"),
		sitterStep: sitter ? { current: "skills" } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: spotJardin,
				size: 150
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.g4.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t("arrival.g4.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.g4.text")
					})
				]
			}),
			SKILL_CATEGORIES.map((cat) => {
				const own = competences.filter((c) => !SKILL_CATEGORIES.some((k) => k.suggestions.includes(c)));
				const list = cat.key === "competences" ? [...cat.suggestions, ...own] : cat.suggestions;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MultiChoice, {
					label: t(`arrival.g4.groups.${cat.key}`),
					value: competences.filter((c) => list.includes(c)),
					options: list.map((s) => ({
						value: s,
						label: s
					})),
					onChange: (v) => choose([...competences.filter((c) => !list.includes(c)), ...v])
				}, cat.key);
			}),
			competences.some(isHomeworkSkill) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "note",
				className: "text-sm text-muted-foreground",
				children: "Aide aux devoirs : chaque séance se déroule en présence d'un parent ou d'un adulte du foyer de l'enfant, qui reste votre interlocuteur (conditions d'utilisation, article 7.4)."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "g4-free",
						children: t("arrival.g4.free_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "g4-free",
						className: "arrival-field",
						rows: 3,
						maxLength: 200,
						value: helpsWith,
						onChange: (e) => setHelpsWith(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: t("arrival.g4.free_help")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				htmlFor: "g4-available",
				className: "flex cursor-pointer items-start gap-[14px] rounded-2xl bg-[#E6EFE9] p-[14px]",
				"data-testid": "g4-available",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
					id: "g4-available",
					checked: available,
					onCheckedChange: setAvailable,
					className: "mt-0.5 shrink-0"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm leading-snug text-[#235741]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "block font-semibold",
						children: t("arrival.g4.available_title")
					}), t("arrival.g4.available_text")]
				})]
			}),
			atMax && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-muted-foreground",
				children: t("arrival.g4.max")
			}),
			moneyError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: t("arrival.g4.money")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: save,
				disabled: saving,
				children: t("arrival.continue")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: () => navigate(nextUrl),
					children: t("arrival.g4.later")
				})
			})
		]
	});
};
/**
* N1, Application et notifications (lot 2, facultatif).
* Sauté si les notifications sont déjà actives ici ou impossibles.
* Sur iPhone hors application installée : deux étapes, aucun appel à enablePush.
*/
var sitterReady = new URL("../../assets/aquarelles/arrivee-email-360.webp", import.meta.url).href;
var clearPending = () => {
	try {
		localStorage.removeItem(N1_PENDING_KEY);
	} catch {}
};
var ArriveeApplication = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const carry = readCarry(params);
	const owner = carry.flow === "owner";
	const nextUrl = afterN1(carry);
	const { canPrompt } = usePwaInstall();
	const [config, setConfig] = (0, import_react.useState)(null);
	const [nearby, setNearby] = (0, import_react.useState)(true);
	const [applications, setApplications] = (0, import_react.useState)(true);
	const [messages, setMessages] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const mode = user ? n1Mode({
		support: pushSupport(),
		subscribed: hasLocalPushSubscription(user.id)
	}) : "skip";
	(0, import_react.useEffect)(() => {
		if (!user) return;
		if (mode === "skip") {
			clearPending();
			navigate(nextUrl, { replace: true });
			return;
		}
		if (mode === "ios-install") {
			try {
				localStorage.setItem(N1_PENDING_KEY, arrivalUrl("/arrivee/application", carry));
			} catch {}
			return;
		}
		getPushConfig(user.id).then(setConfig).catch(() => setConfig({ enabled: false }));
	}, [user?.id, mode]);
	useArrivalViewed("N1", !!user && mode !== "skip");
	const finish = () => {
		clearPending();
		trackArrival("completed", "N1");
		navigate(nextUrl);
	};
	const skip = () => {
		if (user) postponePushOffer(user.id);
		trackEvent("arrival_push_skipped", { source: "/arrivee/application" });
		clearPending();
		navigate(nextUrl);
	};
	const activate = async () => {
		if (!user || !config) return;
		setBusy(true);
		setFailed(false);
		try {
			const nearbySits = !owner && nearby;
			await enablePush(user.id, config, {
				messages,
				applications,
				nearbySits
			});
			trackEvent("arrival_push_enabled", {
				source: "/arrivee/application",
				metadata: { nearby: nearbySits }
			});
			finish();
		} catch {
			setFailed(true);
			setBusy(false);
		}
	};
	if (!user || mode === "skip") return null;
	const toggles = owner ? [{
		id: "apps",
		label: t("arrival.n1.sitter_applies"),
		on: applications,
		set: setApplications
	}, {
		id: "msg",
		label: t("arrival.n1.messages"),
		on: messages,
		set: setMessages
	}] : [
		{
			id: "nearby",
			label: t("arrival.n1.nearby"),
			on: nearby,
			set: setNearby
		},
		{
			id: "apps",
			label: t("arrival.n1.owner_replies"),
			on: applications,
			set: setApplications
		},
		{
			id: "msg",
			label: t("arrival.n1.messages"),
			on: messages,
			set: setMessages
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.n1.header"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: sitterReady,
				size: 170
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.n1.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t(owner ? "arrival.n1.title_owner" : "arrival.n1.title_sitter")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t(owner ? "arrival.n1.text_owner" : "arrival.n1.text_sitter")
					})
				]
			}),
			mode === "ios-install" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-4",
				"data-testid": "n1-ios",
				children: [["ios1_title", "ios1_text"], ["ios2_title", "ios2_text"]].map(([title, text], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card font-semibold",
						children: i + 1
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold",
						children: t(`arrival.n1.${title}`)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm text-muted-foreground",
						children: t(`arrival.n1.${text}`)
					})] })]
				}, title))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					canPrompt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "arrival-primary",
						onClick: () => {
							trackEvent("arrival_install_clicked", { source: "/arrivee/application" });
							requestInstall();
						},
						children: t("arrival.n1.install")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "arrival-primary",
						disabled: !config?.enabled || busy,
						onClick: activate,
						children: t("arrival.n1.enable")
					}),
					failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-sm text-destructive",
						children: t("arrival.n1.error")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "arrival-eyebrow mb-2",
					children: t("arrival.n1.when")
				}), toggles.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					htmlFor: `n1-${x.id}`,
					className: "flex min-h-[44px] items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: x.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						id: `n1-${x.id}`,
						checked: x.on,
						onCheckedChange: x.set
					})]
				}, x.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-link text-sm",
					onClick: skip,
					children: t("arrival.n1.later")
				})
			})
		]
	});
};
/**
* Lot 2, G5 / G5b : gardes ouvertes triées par distance à la commune du
* membre, score d'affinité calculé comme sur les cartes d'annonces
* (computeAffinityResultFull). On trie, on n'élimine jamais.
*/
/** Besoins ouverts autour d'un point (lecture autorisée aux membres connectés : statut open). */
async function loadNearbyNeeds(userId, me, competences) {
	if (!me) return [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const { data, error } = await supabase.from("small_missions").select("id, slug, title, description, city, category, latitude, longitude, date_needed, accepting_applications, mission_type, moderation_hidden_at, user_id").eq("status", "open").neq("user_id", userId).is("moderation_hidden_at", null).order("created_at", { ascending: false }).limit(200);
	if (error || !data) return [];
	const cards = data.filter((m) => (m.mission_type ?? "besoin") === "besoin" && m.category !== "projet" && m.accepting_applications !== false && (!m.date_needed || m.date_needed >= today) && m.latitude != null && m.longitude != null).map((m) => ({
		id: m.id,
		path: `/petites-missions/${m.slug || m.id}`,
		title: m.title,
		city: m.city || "",
		category: m.category ?? null,
		description: m.description ?? null,
		distanceKm: Math.round(haversineDistance(me, {
			lat: Number(m.latitude),
			lng: Number(m.longitude)
		}))
	}));
	return pickNearbyNeeds(cards, deriveCategoriesFromCompetences(competences), 30);
}
async function scoreCards(cards, raws, sitter) {
	if (!sitter || cards.length === 0) return;
	const propIds = cards.map((c) => raws.get(c.id)?.property_id).filter(Boolean);
	const ownerIds = cards.map((c) => raws.get(c.id)?.user_id).filter(Boolean);
	const [pets, owners, props] = await Promise.all([
		supabase.from("public_pets").select("property_id, species, special_needs, photo_url, breed").in("property_id", propIds),
		supabase.from("public_owner_profiles").select("user_id, preferred_sitter_types, home_ambiance, languages, interests, life_pace, presence_expected").in("user_id", ownerIds),
		supabase.from("properties").select("id, car_required").in("id", propIds)
	]);
	for (const c of cards) {
		const raw = raws.get(c.id);
		const o = (owners.data ?? []).find((x) => x.user_id === raw?.user_id) ?? {};
		c.affinity = computeAffinityResultFull({
			preferred_sitter_types: o.preferred_sitter_types,
			home_ambiance: o.home_ambiance,
			languages: o.languages,
			interests: o.interests,
			life_pace: o.life_pace,
			presence_expected: o.presence_expected,
			pets: (pets.data ?? []).filter((p) => p.property_id === raw?.property_id),
			accepts_sitter_pets: raw?.accepts_sitter_pets ?? null,
			accepts_sitter_children: raw?.accepts_sitter_children ?? null,
			car_required: (props.data ?? []).find((p) => p.id === raw?.property_id)?.car_required ?? null,
			distance_km: c.distanceKm
		}, sitter);
	}
}
async function loadFirstStep(userId) {
	const [{ data: profile }, { data: sitter }, shared, alertRes, gallery] = await Promise.all([
		fetchMyProfile(userId, { fresh: true }),
		fetchMySitterProfile(userId, { fresh: true }),
		fetchOpenPublishedSits(userId),
		supabase.from("alert_preferences").select("id").eq("user_id", userId).eq("active", true).contains("alert_types", ["gardes"]).limit(1).maybeSingle(),
		supabase.from("sitter_gallery").select("id", {
			count: "exact",
			head: true
		}).eq("user_id", userId)
	]);
	const p = profile ?? {};
	const me = typeof p.latitude === "number" && typeof p.longitude === "number" ? {
		lat: p.latitude,
		lng: p.longitude
	} : null;
	const rows = shared.rows.filter((r) => r.accepting_applications === true);
	const ownerIds = Array.from(new Set(rows.map((r) => r.user_id).filter(Boolean)));
	const { data: owners } = ownerIds.length ? await publicProfilesLoader.rows(ownerIds) : { data: [] };
	const ownerById = new Map((owners ?? []).map((o) => [o.id, o]));
	const raws = /* @__PURE__ */ new Map();
	const cards = rows.map((r) => {
		raws.set(r.id, r);
		const o = ownerById.get(r.user_id);
		const d = me && typeof o?.latitude_approx === "number" && typeof o?.longitude_approx === "number" ? Math.round(haversineDistance(me, {
			lat: o.latitude_approx,
			lng: o.longitude_approx
		})) : null;
		return {
			id: r.id,
			title: r.title ?? null,
			city: r.city || o?.city || "",
			start_date: r.start_date ?? null,
			end_date: r.end_date ?? null,
			cover: r.cover_photo_url ?? null,
			distanceKm: d,
			affinity: null
		};
	});
	const pick = pickFirstSteps(cards);
	const competences = Array.isArray(sitter?.competences) ? sitter.competences : [];
	const needsPromise = loadNearbyNeeds(userId, me, competences).catch(() => []);
	await scoreCards(Array.from(new Set([pick.best, ...pick.closest].filter(Boolean))), raws, sitter).catch(() => {});
	return {
		city: p.city || "",
		hasNear: pick.hasNear,
		best: pick.best,
		nearCount: pick.nearCount,
		total: pick.total,
		closest: pick.closest,
		...(() => {
			const sp = sitter ?? {};
			const r = computeSitterCompletion({
				role: "sitter",
				...p,
				competences: sp.competences ?? null,
				lifestyle: sp.lifestyle ?? null,
				geographic_radius: sp.geographic_radius ?? null,
				interests: sp.interests ?? null,
				languages: sp.languages ?? null,
				life_pace: sp.life_pace ?? null,
				animal_types: sp.animal_types ?? null,
				sitter_gallery_count: gallery?.count ?? 0
			});
			return {
				completion: r.score,
				missing: r.missing
			};
		})(),
		hasAvatar: !!p.avatar_url,
		hasSkills: Array.isArray(sitter?.competences) && sitter.competences.length > 0,
		alertActive: !!alertRes?.data,
		needs: await needsPromise,
		competences,
		helpsWith: (p.helps_with ?? "").trim(),
		availableForHelp: p.available_for_help === true,
		role: p.role ?? null
	};
}
/** Compteur des membres aux savoir-faire à partager dans un rayon (une seule lecture). */
async function helpersCounter(userId) {
	const [{ data: me }, res] = await Promise.all([fetchMyProfile(userId), supabase.from("public_profiles").select("id, first_name, latitude_approx, longitude_approx").eq("available_for_help", true).not("skill_categories", "eq", "{}").order("id", { ascending: true }).limit(1e3)]);
	const p = me ?? {};
	const center = typeof p.latitude === "number" && typeof p.longitude === "number" ? {
		lat: p.latitude,
		lng: p.longitude
	} : null;
	const list = res.data ?? [];
	return {
		city: p.city || "",
		count: async (r) => !center ? 0 : list.filter((h) => h.id !== userId && h.latitude_approx != null && h.longitude_approx != null && haversineDistance(center, {
			lat: h.latitude_approx,
			lng: h.longitude_approx
		}) <= r).length,
		initials: (r) => !center ? [] : list.filter((h) => h.id !== userId && h.latitude_approx != null && h.longitude_approx != null && (h.first_name ?? "").trim()).map((h) => ({
			h,
			d: haversineDistance(center, {
				lat: h.latitude_approx,
				lng: h.longitude_approx
			})
		})).filter((x) => x.d <= r).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => String(x.h.first_name).trim().charAt(0).toUpperCase())
	};
}
/**
* Lot G-ENT2 (01/11/2026, maquette « Parcours gardien v2 ») : l'entraide au
* premier pas du gardien.
* - Besoins ouverts près de chez la personne (au plus trois), « Je peux »
*   ouvre la fiche du besoin où la réponse se donne.
* - Sans besoin proche : la proposition de la personne, écrite d'après ses
*   savoir-faire (profiles.helps_with), publiée en un geste. Elle s'affiche
*   dans « Autour de vous » (vue public_helpers) pour les gens du coin.
* - Carte miroir : faire garder sa maison, avec le même compte.
*/
var universGardes = new URL("../../assets/aquarelles/univers-gardes-320.webp", import.meta.url).href;
var HELPS_WITH_MAX = 200;
function G5Needs({ data, className = "" }) {
	const t = useArrivalT();
	const needs = data.needs ?? [];
	if (!needs.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(G5Offer, {
		data,
		className
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "g5-needs",
		className,
		"data-testid": "g5-needs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "g5-needs",
				className: "text-xl font-semibold leading-snug lg:text-2xl",
				children: t("arrival.g5e.needs_title")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm text-muted-foreground lg:text-[15px]",
				children: t("arrival.g5e.needs_text")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-1.5",
				children: needs.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-[14px] border-b border-border py-[14px] last:border-b-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: MISSION_SPOT_SMALL[missionSpotKey(n.category, n.title, n.description)],
							alt: "",
							"aria-hidden": "true",
							width: 56,
							height: 56,
							className: "h-14 w-14 shrink-0 object-contain lg:h-[72px] lg:w-[72px]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] font-semibold leading-snug lg:text-base",
								children: n.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-[13px] text-muted-foreground lg:text-sm",
								children: n.distanceKm != null ? t("arrival.g5e.need_meta", {
									city: n.city,
									d: Math.max(n.distanceKm, 1)
								}) : n.city
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: n.path,
							className: "arrival-outline shrink-0",
							onClick: () => void trackEvent("arrival_g5_need_clicked", {
								source: "arrival",
								metadata: { mission_id: n.id }
							}),
							children: t("arrival.g5e.can")
						})
					]
				}, n.id))
			})
		]
	});
}
function G5Offer({ data, className = "" }) {
	const t = useArrivalT();
	const [phrase, setPhrase] = (0, import_react.useState)(data.helpsWith || helpOfferPhrase(data.competences ?? []));
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [money, setMoney] = (0, import_react.useState)(false);
	const [published, setPublished] = (0, import_react.useState)(!!data.helpsWith && data.availableForHelp);
	const city = data.city;
	const publish = async () => {
		const text = phrase.trim().slice(0, HELPS_WITH_MAX);
		if (!text) return;
		if (hasMoneyMention(text)) {
			setMoney(true);
			return;
		}
		setSaving(true);
		setFailed(false);
		setMoney(false);
		const { data: auth } = await supabase.auth.getUser();
		const uid = auth.user?.id;
		if (!uid) {
			setSaving(false);
			setFailed(true);
			return;
		}
		const { error } = await supabase.from("profiles").update({
			helps_with: text,
			available_for_help: true
		}).eq("id", uid);
		setSaving(false);
		if (error) {
			setFailed(true);
			return;
		}
		invalidateMyProfile(uid);
		setPhrase(text);
		setEditing(false);
		setPublished(true);
		trackEvent("arrival_g5_offer_published", {
			source: "arrival",
			metadata: { prefilled: !data.helpsWith }
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "g5-offer",
		className,
		"data-testid": "g5-offer",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "g5-offer",
				className: "text-xl font-semibold leading-snug lg:text-2xl",
				children: published ? t("arrival.g5e.offer_live_title", { city }) : city ? t("arrival.g5e.offer_title", { city }) : t("arrival.g5e.offer_title_nocity")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm leading-relaxed text-muted-foreground",
				children: t(published ? "arrival.g5e.offer_live_text" : "arrival.g5e.offer_text")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "arrival-card mt-[14px] p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-muted-foreground",
						children: t(published ? "arrival.g5e.offer_yours" : "arrival.g5e.offer_label")
					}),
					editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						"aria-label": t("arrival.g5e.offer_label"),
						className: "arrival-field mt-2",
						rows: 3,
						maxLength: HELPS_WITH_MAX,
						value: phrase,
						onChange: (e) => setPhrase(e.target.value)
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-base leading-relaxed",
						children: phrase
					}),
					!editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "arrival-link mt-1 text-[13px]",
						onClick: () => setEditing(true),
						children: t("arrival.g5e.offer_edit")
					})
				]
			}),
			money && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-2 text-sm text-destructive",
				children: t("arrival.g4.money")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			!published || editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-secondary mt-[14px] w-full",
				onClick: publish,
				disabled: saving || !phrase.trim(),
				children: t(published ? "arrival.g5e.offer_save" : "arrival.g5e.offer_publish")
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-[14px] text-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/petites-missions",
					className: "arrival-link",
					children: t("arrival.g5e.offer_see")
				})
			})
		]
	});
}
function G5OwnerMirror({ role, className = "" }) {
	const t = useArrivalT();
	const navigate = useNavigate$1();
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const target = "/sits/create?source=arrival_g5";
	const go = async () => {
		trackEvent("arrival_g5_owner_mirror_clicked", {
			source: "arrival",
			metadata: { role }
		});
		if (role === "sitter") {
			setSaving(true);
			setFailed(false);
			const { data: auth } = await supabase.auth.getUser();
			const uid = auth.user?.id;
			const { error } = uid ? await supabase.rpc("change_user_role", {
				p_user_id: uid,
				p_new_role: "both"
			}) : { error: true };
			setSaving(false);
			if (error) {
				setFailed(true);
				return;
			}
		}
		navigate(target);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: go,
			disabled: saving,
			"data-testid": "g5-owner-mirror",
			className: "arrival-card flex w-full items-center gap-[14px] p-[14px] text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: universGardes,
				alt: "",
				"aria-hidden": "true",
				width: 80,
				height: 64,
				className: "h-16 w-20 shrink-0 object-contain"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-[15px] font-semibold",
					children: t("arrival.g5e.mirror_title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block text-[13px] leading-snug text-muted-foreground",
					children: t("arrival.g5e.mirror_text")
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed })]
	});
}
/**
* G5 / G5b, Premier pas (lot 2). Une garde à 30 km ou moins : la meilleure
* proche. Sinon : les deux plus proches, quelle que soit la distance.
* Lot G-ENT2 (01/11/2026) : l'entraide au premier pas (besoins proches avec
* « Je peux », sinon proposition écrite d'après les savoir-faire) et la carte
* miroir « Faites garder votre maison ». Deux colonnes sur ordinateur.
*/
var waitingBench = new URL("../../assets/aquarelles/arrivee-banc-360.webp", import.meta.url).href;
var fmt = (d) => (/* @__PURE__ */ new Date(`${d}T12:00:00Z`)).toLocaleDateString("fr-FR", {
	day: "numeric",
	month: "long"
});
var sitDates = (s) => s.start_date && s.end_date ? `du ${fmt(s.start_date)} au ${fmt(s.end_date)}` : "dates à préciser";
function Score({ a }) {
	const t = useArrivalT();
	if (!a || !a.displayed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs text-muted-foreground",
		children: t("arrival.g5.affinity_pending")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "text-sm font-semibold",
		children: [
			Math.round(a.score),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-normal text-muted-foreground",
				children: t("arrival.g5.affinity")
			})
		]
	});
}
var ArriveePremierPas = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		loadFirstStep(user.id).then((d) => {
			if (!cancelled) setData(d);
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [user]);
	useArrivalViewed("G5", !!data);
	if (!user || !data) return null;
	const name = user.firstName;
	const city = data.city;
	const score = data.completion;
	const steps = stepsToReach(score, data.missing.map((m) => m.points), 40);
	const firstMissing = [...data.missing].sort((a, b) => b.points - a.points)[0];
	const profileCard = score < 40 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "arrival-card p-4 space-y-3",
		"data-testid": "g5-profile",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-semibold",
			children: t("arrival.g5.profile_steps", { count: Math.max(steps, 1) })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: firstMissing?.href || "/profile",
			className: "arrival-primary inline-flex items-center justify-center",
			children: t("arrival.g5.profile_cta")
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "arrival-card p-4 flex items-center justify-between gap-3",
		"data-testid": "g5-profile-ok",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm",
			children: t("arrival.g5.profile_ok")
		}), !data.hasAvatar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/profile?section=identite",
			className: "arrival-choice shrink-0",
			children: t("arrival.g5.add")
		})]
	});
	const almaLine = data.alertActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-3",
		"data-testid": "g5-alma-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, {
			size: 32,
			mood: "gentle",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-foreground/80",
			children: t("arrival.g5.alma_line")
		})]
	}) : null;
	const mirror = data.role === "owner" || data.role === "both" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(G5OwnerMirror, { role: data.role });
	if (data.hasNear && data.best) {
		const b = data.best;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
			header: t("arrival.steps_sitter.first"),
			sitterStep: { current: "first" },
			wide: true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
					name: "robots",
					content: "noindex, nofollow"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.g5.eyebrow") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold lg:text-[44px] lg:leading-[1.1]",
						children: name ? t("arrival.g5.title", {
							city,
							name
						}) : t("arrival.g5.title_noname", { city })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-6 lg:grid lg:grid-cols-[520px_minmax(0,1fr)] lg:items-start lg:gap-x-[60px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6 lg:col-start-1",
							children: [
								score < 40 && profileCard,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "arrival-card overflow-hidden",
									"data-testid": "g5-best",
									children: [b.cover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: b.cover,
										alt: "",
										className: "h-40 w-full object-cover"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: t("arrival.g5.at", {
														city: b.city,
														d: b.distanceKm
													})
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { a: b.affinity })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold",
												children: b.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: sitDates(b)
											}),
											!!b.affinity?.matched?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-2 text-xs",
												children: b.affinity.matched.slice(0, 2).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-[color:var(--arrival-field)] px-3 py-1",
													children: m
												}, m))
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/annonces/${b.id}`,
												className: "arrival-primary inline-flex items-center justify-center",
												children: t("arrival.g5.discover")
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: [
										t("arrival.g5.count_line", {
											n: data.nearCount,
											total: data.total
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/search",
											className: "arrival-link",
											children: t("arrival.g5.all")
										})
									]
								}),
								almaLine
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-6 pt-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(G5Needs, { data })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6 lg:col-start-1",
							children: [
								mirror,
								score >= 40 && profileCard,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center lg:text-left",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/dashboard",
										className: "arrival-link text-sm",
										children: t("arrival.g5.dashboard")
									})
								})
							]
						})
					]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.steps_sitter.first"),
		sitterStep: { current: "first" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: waitingBench,
				size: 170
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.g5.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: name ? t("arrival.g5b.title", { name }) : t("arrival.g5b.title_noname")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.g5b.text", { city })
					})
				]
			}),
			score < 40 && profileCard,
			data.closest.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				"data-testid": "g5b-closest",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "arrival-eyebrow",
					children: t("arrival.g5b.closest")
				}), data.closest.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/annonces/${s.id}`,
					className: "arrival-card flex items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold",
						children: t("arrival.g5b.sit_at", { city: s.city })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm text-muted-foreground",
						children: s.distanceKm != null ? t("arrival.g5b.sit_meta", {
							d: s.distanceKm,
							dates: sitDates(s)
						}) : sitDates(s)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { a: s.affinity })]
				}, s.id))]
			}),
			almaLine,
			data.alertActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "arrival-card p-4 space-y-1",
				"data-testid": "g5b-alert",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("arrival.g5b.alert_text") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/settings?section=alerts",
					className: "arrival-link text-sm",
					children: t("arrival.g5b.alert_link")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(G5Needs, {
				data,
				className: "pt-4"
			}),
			mirror,
			score >= 40 && profileCard,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					className: "arrival-link text-sm",
					children: t("arrival.g5.dashboard")
				})
			})
		]
	});
};
/**
* E1, Premier pas entraide (lot 2). Le besoin ouvre le formulaire existant
* de coup de main, pré-rempli, avec ses règles de publication.
* Lot E1-v2 (01/11/2026, maquette « Entraide v2 ») : aquarelle, phrase qui
* légitime la demande, initiales des personnes disponibles les plus proches,
* idées à toucher, ce qui se passe ensuite, cartes illustrées.
*/
var universEntraide = new URL("../../assets/aquarelles/univers-entraide-320.webp", import.meta.url).href;
var universEnsemble = new URL("../../assets/aquarelles/univers-ensemble-320.webp", import.meta.url).href;
var spotJeux = new URL("../../assets/missions/spot-jeux-160.webp", import.meta.url).href;
var FACE_COLORS = [
	"#7A9E8A",
	"#B08463",
	"#6F8FA6"
];
var IDEAS = [
	"idea1",
	"idea2",
	"idea3",
	"idea4"
];
var entraideCreateUrl = (need) => {
	return `/petites-missions/creer?${new URLSearchParams({
		titre: need.trim(),
		description: need.trim()
	}).toString()}`;
};
var ArriveeEntraide = () => {
	const t = useArrivalT();
	const { user } = useAuth();
	const navigate = useNavigate$1();
	const [need, setNeed] = (0, import_react.useState)("");
	const [near, setNear] = (0, import_react.useState)(null);
	useArrivalViewed("E1", !!user);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		helpersCounter(user.id).then(async (c) => {
			const r = await resolveProximity(c.count);
			if (!cancelled && r && c.city) setNear({
				...r,
				city: c.city,
				initials: c.initials(r.radius)
			});
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [user]);
	if (!user) return null;
	const name = user.firstName;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.steps_sitter.first"),
		sitterStep: {
			current: "first",
			entraide: true
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: universEntraide,
				size: 130
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.e1.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: name ? t("arrival.e1.title", { name }) : t("arrival.e1.title_noname")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "arrival-title text-lg italic leading-relaxed text-foreground/80",
						children: t("arrival.e1.lead")
					}),
					near && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						"data-testid": "e1-nearby",
						children: [near.initials.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex shrink-0 pl-2.5",
							"aria-hidden": "true",
							children: near.initials.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "-ml-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--arrival-bg)] text-sm font-semibold text-white",
								style: { background: FACE_COLORS[i % FACE_COLORS.length] },
								children: l
							}, i))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-snug text-foreground/80",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trans, {
								i18nKey: "arrival.e1.nearby",
								values: {
									count: near.count,
									radius: near.radius,
									city: near.city
								},
								components: { 1: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {}) }
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "e1-need",
						children: t("arrival.e1.need_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "e1-need",
						className: "arrival-field",
						rows: 3,
						maxLength: 300,
						value: need,
						placeholder: t("arrival.e1.need_placeholder"),
						onChange: (e) => setNeed(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pt-1 text-[13px] text-muted-foreground",
						children: t("arrival.e1.ideas")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: IDEAS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "arrival-choice inline-flex items-center !min-h-[40px] !px-3 !py-1 !text-[13px]",
							"aria-pressed": need === t(`arrival.e1.${k}`),
							onClick: () => {
								setNeed(t(`arrival.e1.${k}`));
								trackEvent("arrival_e1_idea_clicked", {
									source: "arrival",
									metadata: { idea: k }
								});
							},
							children: t(`arrival.e1.${k}`)
						}, k))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "arrival-primary",
					disabled: need.trim().length < 3,
					onClick: () => {
						trackArrival("completed", "E1");
						navigate(entraideCreateUrl(need));
					},
					children: t("arrival.e1.publish")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-[13px] leading-snug text-muted-foreground",
					children: t("arrival.e1.how")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: arrivalUrl("/arrivee/savoir-faire", {
						flow: "entraide",
						next: "/arrivee/entraide"
					}),
					className: "arrival-card flex items-center gap-[14px] p-[14px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: spotJeux,
						alt: "",
						"aria-hidden": "true",
						width: 56,
						height: 56,
						className: "h-14 w-14 shrink-0 object-contain"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: t("arrival.e1.offer_title")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted-foreground",
							children: t("arrival.e1.offer_text")
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/projets",
					className: "arrival-card flex items-center gap-[14px] p-[14px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: universEnsemble,
						alt: "",
						"aria-hidden": "true",
						width: 56,
						height: 48,
						className: "h-12 w-14 shrink-0 object-contain"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: t("arrival.e1.projects_title")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm text-muted-foreground",
							children: t("arrival.e1.projects_text")
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/dashboard",
					className: "arrival-link text-sm",
					children: t("arrival.e1.dashboard")
				})
			})
		]
	});
};
/**
* P1, Faisons connaissance (lot 1). Prénom, localisation, type de logement.
* Le logement créé ne porte ni pièces, ni chambres, ni environnement.
*/
var maisonSeule = new URL("../../assets/aquarelles/arrivee-bonjour-360.webp", import.meta.url).href;
var TYPES = [
	"house",
	"apartment",
	"farm",
	"chalet",
	"other"
];
/** Écritures de P1, pures et testables. */
function buildP1Writes(i) {
	const country = i.country || "FR";
	const profile = {
		first_name: i.firstName.trim(),
		postal_code: i.postalCode.trim(),
		city: i.city.trim(),
		country,
		onboarding_minimal_completed: true
	};
	if (i.arrivalIntent) profile.arrival_intent = i.arrivalIntent;
	if (country === "FR") profile.departement_code = departmentCodeFromPostal(i.postalCode);
	return {
		profile,
		property: i.hasProperty ? null : {
			user_id: i.userId,
			type: i.type,
			environment: null,
			rooms_count: null,
			bedrooms_count: null
		}
	};
}
function p1Valid(o) {
	return o.firstName.trim().length >= 2 && o.city.trim().length > 0 && !!o.type && !!o.country && isPostalCodeValidForCountry(o.postalCode, o.country);
}
var ArriveeVousProprietaire = () => {
	const t = useArrivalT();
	const { user, refreshProfile } = useAuth();
	const navigate = useNavigate$1();
	const [params] = useSearchParams();
	const next = safeNext(params.get("next"), "/sits/create?source=signup");
	const departUrl = `/arrivee/depart?next=${encodeURIComponent(next)}`;
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [hasProperty, setHasProperty] = (0, import_react.useState)(false);
	const [intentMissing, setIntentMissing] = (0, import_react.useState)(false);
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [postalCode, setPostalCode] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("FR");
	const [type, setType] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let cancelled = false;
		(async () => {
			const [{ data: p }, { count }, { data: auth }] = await Promise.all([
				fetchMyProfile(user.id, { fresh: true }),
				supabase.from("properties").select("id", {
					count: "exact",
					head: true
				}).eq("user_id", user.id),
				supabase.auth.getUser()
			]);
			if (cancelled) return;
			const prof = p ?? {};
			const meta = auth?.user?.user_metadata ?? {};
			const metaName = meta.given_name || meta.first_name || (meta.full_name || meta.name || "").split(" ")[0] || "";
			setIntentMissing(!prof.arrival_intent);
			const has = (count ?? 0) > 0;
			if (canSkipP1({
				firstName: prof.first_name,
				city: prof.city,
				hasProperty: has
			})) {
				navigate(departUrl, { replace: true });
				return;
			}
			setFirstName(prof.first_name || metaName);
			setPostalCode(prof.postal_code || "");
			setCity(prof.city || "");
			setCountry(prof.country || "FR");
			setHasProperty(has);
			setLoading(false);
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	useArrivalViewed("P1", !loading);
	const valid = p1Valid({
		firstName,
		postalCode,
		city,
		country,
		type: hasProperty ? "x" : type
	});
	const save = async () => {
		if (!user || !valid) return;
		setSaving(true);
		setFailed(false);
		const w = buildP1Writes({
			userId: user.id,
			firstName,
			postalCode,
			city,
			country,
			type,
			hasProperty,
			arrivalIntent: intentMissing ? "owner" : null
		});
		const { error } = await supabase.from("profiles").update(w.profile).eq("id", user.id);
		if (error) {
			setSaving(false);
			setFailed(true);
			return;
		}
		if (w.property) {
			const { error: pErr } = await supabase.from("properties").insert(w.property);
			if (pErr) {
				setSaving(false);
				setFailed(true);
				return;
			}
			setHasProperty(true);
		}
		await invalidateMyOnboardingStatus(user.id);
		trackArrival("completed", "P1");
		Promise.resolve(refreshProfile?.()).catch(() => {});
		navigate(departUrl);
	};
	const frenchMatch = useFrenchPlaceHint(country !== "FR", city, postalCode);
	if (!user || loading) return null;
	const abroad = country !== "FR";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ArrivalShell, {
		header: t("arrival.p1.header"),
		stepBar: "you",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex, nofollow"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gouache, {
				src: maisonSeule,
				size: 170
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: t("arrival.p1.eyebrow") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-semibold",
						children: t("arrival.p1.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/80",
						children: t("arrival.p1.text")
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "arrival-firstname",
					children: t("arrival.p1.name_label")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "arrival-firstname",
					className: "arrival-field",
					value: firstName,
					autoComplete: "given-name",
					onChange: (e) => setFirstName(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: t("arrival.p1.where_label")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostalCodeCityFields, {
						city,
						postalCode,
						country,
						cityLabel: t("arrival.p1.city"),
						postalLabel: t("arrival.p1.postal"),
						inputClassName: "arrival-field rounded-lg",
						abroadLabel: t("arrival.p1.abroad"),
						franceLabel: t("arrival.p1.in_france"),
						onChange: (v) => {
							if (v.city !== void 0) setCity(v.city);
							if (v.postal_code !== void 0) setPostalCode(v.postal_code);
							if (v.country !== void 0) setCountry(v.country ?? "");
						}
					}),
					abroad && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "arrival-postal-abroad",
								children: t("arrival.p1.postal")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "arrival-postal-abroad",
								className: "arrival-field",
								value: postalCode,
								maxLength: 12,
								autoComplete: "postal-code",
								onChange: (e) => setPostalCode(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrenchPlaceHint, {
								match: frenchMatch,
								onLiveInFrance: (m) => {
									setCountry("FR");
									setCity(m.city);
									setPostalCode(m.postalCode);
								}
							})
						]
					})
				]
			}),
			!hasProperty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SingleChoice, {
				id: "arrival-type",
				label: t("arrival.p1.type_label"),
				value: type,
				onChange: setType,
				options: TYPES.map((v) => ({
					value: v,
					label: t(`arrival.p1.types.${v}`)
				}))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveError, { show: failed }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "arrival-primary",
				onClick: save,
				disabled: !valid || saving,
				children: t("arrival.continue")
			})
		]
	});
};
/** Lot 2 : ?flow=sitter|entraide affiche G1, sinon P1. */
var ArriveeVous = () => {
	const [params] = useSearchParams();
	const flow = params.get("flow");
	return flow === "sitter" || flow === "entraide" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArriveeVousGardien, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArriveeVousProprietaire, {});
};
//#endregion
export { ArriveeEntraide as E1, ArriveeGarder as G2, ArriveeVousConnaitre as G3, ArriveeSavoirFaire as G4, ArriveePremierPas as G5, ArriveeApplication as N1, buildP1Writes, ArriveeVous as default, p1Valid };
