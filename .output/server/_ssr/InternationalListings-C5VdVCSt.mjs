import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { i as i18n, o as useTranslation } from "./react-DN1aXhBb.mjs";
import { t as Earth } from "../_libs/lucide-react59.mjs";
import { t as MapPin } from "../_libs/lucide-react106.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { t as Head } from "./Head-SrfTCyY2.mjs";
import { t as Skeleton } from "./skeleton-DiZLvPFt.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { n as getCountryName, r as isValidCountryCode } from "./countries-C8eZLPvL.mjs";
import { t as require_leaflet_src } from "../_libs/leaflet.mjs";
import { n as MapContainer, r as useMap, t as TileLayer } from "../_libs/react-leaflet.mjs";
import { t as Marker } from "../_libs/react-leaflet4.mjs";
import { t as Popup } from "../_libs/react-leaflet5.mjs";
import { a as MAP_TILE_WORLD_URL, i as MAP_TILE_WORLD_ATTRIBUTION, o as MapErrorBoundary, t as LeafletUnmountGuard } from "./mapTiles-otqgI8Rd.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { l as fromPhoton, r as computeMapViewport } from "./sitterSearch-C_fFQSGt.mjs";
import { o as publicSitPeriod } from "./publicOpenSits-BpSNlKH4.mjs";
import { n as communeDeptFromCoords, p as pointUsable, t as checkGeocodedPoint } from "./sitSearchRules-BzOMCrBJ.mjs";
import { a as applyIntlRadius, c as fetchIntlOpenSits, d as intlCountryCounts, f as intlPlaceLabel, g as uniquePlaceKeys, h as placeKey, i as SPECIES_LABELS, l as filterIntl, m as parseUrlPoint, n as DEST_WORLD, o as carryOverParams, p as intlTitle, r as IntlPoolTruncatedError, s as closestSortAvailable, u as geocodeIntlPlace } from "./intlSitSearch-OBXWC3p_.mjs";
import { n as isStartedOpenSit } from "./sitStarted-RXJsl3HM.mjs";
import { t as DestinationCountrySelect } from "./DestinationCountrySelect-aGdyaAg2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/InternationalListings-C5VdVCSt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_leaflet_src = /* @__PURE__ */ __toESM(require_leaflet_src());
i18n.addResourceBundle("fr", "common", JSON.parse("{\"intl_listings\":{\"meta_title\":\"Annonces de garde d'animaux à l'étranger | Guardiens\",\"meta_description\":\"Annonces de garde d'animaux à domicile hors de France : Maroc, Espagne, Belgique, Suisse, Portugal et plus. Consultation libre, compte nécessaire pour postuler.\",\"kicker\":\"Annonces hors France\",\"title\":\"Gardes d'animaux à l'étranger\",\"subtitle\":\"Notre communauté grandit aussi au-delà des frontières françaises. Découvrez les annonces publiées par des propriétaires installés à l'étranger, Maroc, Espagne, Belgique, Suisse, Portugal et plus.\",\"back_link\":\"← Revenir aux annonces en France\",\"empty_title\":\"Pas encore d'annonce hors France\",\"empty_body\":\"Vous habitez à l'étranger et cherchez un gardien ? Vous pouvez créer votre annonce sur Guardiens, votre pays sera bien pris en compte.\",\"empty_cta\":\"Publier mon annonce →\",\"default_title\":\"Garde d'animaux\",\"cover_alt\":\"Annonce de garde\",\"flexible_dates\":\"Dates flexibles\"}}"), true, true);
var CANONICAL = "https://guardiens.fr/annonces/international";
var RADII = [
	25,
	50,
	100,
	200
];
var SPECIES = SPECIES_LABELS;
var pinIcon = import_leaflet_src.default.divIcon({
	className: "",
	iconSize: [30, 30],
	iconAnchor: [15, 15],
	html: `<span style="display:block;width:30px;height:30px;border-radius:9999px;background:hsl(var(--primary));border:3px solid hsl(var(--background));box-shadow:0 8px 20px hsl(var(--foreground) / .22);"></span>`
});
function FitView({ bounds, center, zoom }) {
	const map = useMap();
	(0, import_react.useEffect)(() => {
		if (bounds && bounds.length >= 2) map.fitBounds(bounds, {
			padding: [34, 34],
			maxZoom: 10
		});
		else map.setView(center, zoom, { animate: false });
	}, [
		map,
		bounds,
		center,
		zoom
	]);
	return null;
}
function IntlMap({ points, country, center }) {
	const vp = computeMapViewport({
		country,
		center,
		points
	});
	const key = `${country ?? "all"}|${center ? `${center.lat},${center.lng}` : "-"}|${points.map((p) => p.id).join(",")}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-2xl overflow-hidden border border-border bg-card shadow-sm h-[320px] md:h-[420px]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MapContainer, {
			center: vp.center,
			zoom: vp.zoom,
			className: "h-full w-full",
			scrollWheelZoom: false,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeafletUnmountGuard, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FitView, {
					bounds: vp.bounds,
					center: vp.center,
					zoom: vp.zoom
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileLayer, {
					url: MAP_TILE_WORLD_URL,
					attribution: MAP_TILE_WORLD_ATTRIBUTION,
					maxZoom: 19
				}),
				points.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marker, {
					position: [p.lat, p.lng],
					icon: pinIcon,
					title: p.title,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popup, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-foreground",
								children: p.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: p.place
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: p.href,
								className: "text-xs font-semibold text-primary",
								children: "Voir l'annonce"
							})
						]
					}) })
				}, p.id))
			]
		}, key) })
	});
}
var round3 = (n) => Math.round(n * 1e3) / 1e3;
function InternationalListings() {
	const { t } = useTranslation();
	const [params, setParams] = useSearchParams();
	const [all, setAll] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [points, setPoints] = (0, import_react.useState)(/* @__PURE__ */ new Map());
	const [cityCenter, setCityCenter] = (0, import_react.useState)(null);
	const [cityFailed, setCityFailed] = (0, import_react.useState)(false);
	const [cityInput, setCityInput] = (0, import_react.useState)(params.get("ville") ?? "");
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const [activeIdx, setActiveIdx] = (0, import_react.useState)(-1);
	const suggestTimer = (0, import_react.useRef)(null);
	const suggestAbort = (0, import_react.useRef)(null);
	const suggestToken = (0, import_react.useRef)(0);
	const navigate = useNavigate$1();
	const cancelSuggestions = () => {
		suggestToken.current++;
		if (suggestTimer.current) clearTimeout(suggestTimer.current);
		suggestAbort.current?.abort();
		suggestAbort.current = null;
		setSuggestions([]);
		setActiveIdx(-1);
	};
	(0, import_react.useEffect)(() => {
		cancelSuggestions();
	}, [params.toString()]);
	(0, import_react.useEffect)(() => () => {
		if (suggestTimer.current) clearTimeout(suggestTimer.current);
		suggestAbort.current?.abort();
	}, []);
	const rawCountry = (params.get("pays") || "").toUpperCase();
	const world = params.get("pays") === DEST_WORLD;
	const country = rawCountry && rawCountry !== "FR" && isValidCountryCode(rawCountry) ? rawCountry : null;
	const city = params.get("ville") || null;
	const radius = RADII.includes(Number(params.get("rayon"))) ? Number(params.get("rayon")) : 50;
	const start = params.get("debut") || null;
	const end = params.get("fin") || null;
	const speciesLabels = (params.get("animaux") || "").split(",").filter((l) => SPECIES.some((x) => x.label === l));
	const species = speciesLabels.map((l) => SPECIES.find((x) => x.label === l).key);
	const view = params.get("vue") === "carte" ? "carte" : "liste";
	const urlPoint = parseUrlPoint(params.get("lat"), params.get("lng"));
	const update = (patch) => {
		const next = new URLSearchParams(params);
		for (const [k, v] of Object.entries(patch)) if (v === null || v === "") next.delete(k);
		else next.set(k, v);
		setParams(next);
	};
	const formatPeriod = (s, e) => publicSitPeriod(s, e) ?? t("intl_listings.flexible_dates");
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		fetchIntlOpenSits({
			withSpecies: true,
			includeFrance: true
		}).then((rows) => {
			if (!cancelled) setAll(rows);
		}).catch((e) => {
			console.error("[InternationalListings]", e);
			if (!cancelled) {
				setLoadError(e instanceof IntlPoolTruncatedError ? "truncated" : "error");
				setAll([]);
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setCityInput(city ?? "");
		setCityFailed(false);
		if (!city) {
			setCityCenter(null);
			return;
		}
		if (urlPoint) {
			setCityCenter(urlPoint);
			return;
		}
		let cancelled = false;
		setCityCenter(null);
		(country ? geocodeIntlPlace(city, country, geocodeCity) : geocodeCity(city)).then((c) => {
			if (cancelled) return;
			if (c) setCityCenter({
				lat: c.lat,
				lng: c.lng
			});
			else setCityFailed(true);
		});
		return () => {
			cancelled = true;
		};
	}, [
		city,
		country,
		params.get("lat"),
		params.get("lng")
	]);
	const scoped = (0, import_react.useMemo)(() => all ? world || country ? all : all.filter((s) => s.place.country !== "FR") : [], [
		all,
		world,
		country
	]);
	const base = (0, import_react.useMemo)(() => filterIntl(scoped, {
		country,
		start,
		end,
		species
	}), [
		scoped,
		country,
		start,
		end,
		species.join(",")
	]);
	const needPoints = view === "carte" || !!city;
	(0, import_react.useEffect)(() => {
		if (!needPoints || !all) return;
		const todo = uniquePlaceKeys(base).filter((k) => !points.has(k.key));
		if (!todo.length) return;
		let cancelled = false;
		Promise.all(todo.map(async (k) => {
			const c = await geocodeIntlPlace(k.city, k.country, geocodeCity);
			const place = k.place;
			if (c && place && place.country === "FR" && place.dept) {
				const check = checkGeocodedPoint(place, await communeDeptFromCoords(c.lat, c.lng));
				if (!pointUsable(check)) return [k.key, null];
			}
			return [k.key, c];
		})).then((res) => {
			if (cancelled) return;
			setPoints((prev) => {
				const next = new Map(prev);
				for (const [key, c] of res) next.set(key, c ? {
					lat: c.lat,
					lng: c.lng
				} : null);
				return next;
			});
		});
		return () => {
			cancelled = true;
		};
	}, [
		needPoints,
		base,
		all
	]);
	const pointOf = (s) => {
		const k = placeKey(s);
		return k ? points.get(k) ?? null : null;
	};
	const pointsPending = needPoints && uniquePlaceKeys(base).some((k) => !points.has(k.key));
	const { items: radiusItems, unlocated } = (0, import_react.useMemo)(() => applyIntlRadius(base, city ? cityCenter : null, radius, pointOf), [
		base,
		cityCenter,
		city,
		radius,
		points
	]);
	const results = city ? cityCenter ? radiusItems : [] : radiusItems;
	const canClosest = closestSortAvailable(city ? cityCenter : null);
	const sort = params.get("tri") === "proches" && canClosest ? "proches" : "recentes";
	const sorted = (0, import_react.useMemo)(() => {
		const out = [...results];
		if (sort === "proches") out.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
		return out;
	}, [results, sort]);
	const counts = (0, import_react.useMemo)(() => intlCountryCounts((all ?? []).filter((s) => s.place.country !== "FR")), [all]);
	const mapPoints = sorted.flatMap((s) => {
		const p = pointOf(s);
		return p ? [{
			id: s.id,
			...p,
			title: s.title || t("intl_listings.default_title"),
			place: intlPlaceLabel(s.place),
			href: `/annonces/${s.slug || s.id}`
		}] : [];
	});
	const located = mapPoints.length;
	const title = intlTitle(country, city, world);
	const hasFilters = !!(country || world || city || start || end || species.length || params.get("tri"));
	const locating = !!city && (!cityCenter && !cityFailed || !!cityCenter && pointsPending);
	const onCityInput = (v) => {
		setCityInput(v);
		cancelSuggestions();
		if (v.trim().length < 2) return;
		const token = suggestToken.current;
		const forCountry = country;
		suggestTimer.current = setTimeout(async () => {
			const ctrl = new AbortController();
			suggestAbort.current = ctrl;
			try {
				const json = await (await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(v.trim())}&limit=15&lang=fr&layer=city&layer=locality&layer=district`, { signal: ctrl.signal })).json();
				if (token !== suggestToken.current) return;
				const list = fromPhoton(json, forCountry).filter((x) => world || x.country !== "FR").slice(0, 8);
				setSuggestions(list);
				setActiveIdx(list.length ? 0 : -1);
			} catch {
				if (token === suggestToken.current) setSuggestions([]);
			}
		}, 250);
	};
	const onCityKey = (e) => {
		if (e.key === "Escape") {
			cancelSuggestions();
			return;
		}
		if (!suggestions.length) return;
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActiveIdx((i) => (i + 1) % suggestions.length);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			setActiveIdx((i) => i <= 0 ? suggestions.length - 1 : i - 1);
		} else if (e.key === "Enter" && activeIdx >= 0) {
			e.preventDefault();
			pickCity(suggestions[activeIdx]);
		}
	};
	const pickCity = (s) => {
		cancelSuggestions();
		update({
			ville: s.name,
			pays: world ? DEST_WORLD : s.country,
			lat: s.lat != null ? String(round3(s.lat)) : null,
			lng: s.lng != null ? String(round3(s.lng)) : null
		});
	};
	const clearCity = () => {
		cancelSuggestions();
		update({
			ville: null,
			lat: null,
			lng: null,
			tri: null
		});
	};
	const onCountry = (v) => {
		cancelSuggestions();
		if (v === "FR") {
			const q = carryOverParams(params, "france").toString();
			navigate(`/annonces${q ? `?${q}` : ""}`);
			return;
		}
		update({
			pays: v === "etranger" ? null : v,
			ville: null,
			lat: null,
			lng: null,
			tri: null,
			rayon: null
		});
	};
	const toggleSpecies = (k) => {
		const set = new Set(speciesLabels);
		if (set.has(k)) set.delete(k);
		else set.add(k);
		update({ animaux: [...set].join(",") || null });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Head, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("title", { children: t("intl_listings.meta_title") }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "description",
				content: t("intl_listings.meta_description")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("meta", {
				name: "robots",
				content: "noindex,follow"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("link", {
				rel: "canonical",
				href: CANONICAL
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-6xl mx-auto px-4 md:px-6 pt-10 pb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "hidden md:flex text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-3 items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-3.5 w-3.5" }),
								" ",
								t("intl_listings.kicker")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-heading text-2xl md:text-4xl lg:text-5xl font-medium leading-tight text-foreground tracking-tight max-w-3xl",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed",
							children: t("intl_listings.subtitle")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/annonces",
								className: "text-primary font-semibold hover:underline underline-offset-4",
								children: t("intl_listings.back_link")
							}), country === "CA" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/gardiennage-maison-quebec",
								className: "text-primary font-semibold hover:underline underline-offset-4",
								children: "Gardiennage de maison au Québec"
							})] }) : null]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Rechercher une garde à l'étranger",
					className: "max-w-6xl mx-auto px-4 md:px-6 pb-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-card p-4 md:p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Pays de destination"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DestinationCountrySelect, {
											value: country ?? (world ? "monde" : "etranger"),
											onChange: onCountry,
											counts
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 relative min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												htmlFor: "intl-city",
												className: "text-xs font-medium text-muted-foreground",
												children: ["Ville ", country ? `(${getCountryName(country)})` : world ? "(tous pays, France incluse)" : "(hors France)"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													id: "intl-city",
													value: cityInput,
													onChange: (e) => onCityInput(e.target.value),
													placeholder: country ? `Une ville, ${getCountryName(country)}` : world ? "Une ville, tous pays" : "Une ville à l'étranger",
													onKeyDown: onCityKey,
													role: "combobox",
													"aria-expanded": suggestions.length > 0,
													"aria-activedescendant": activeIdx >= 0 ? `intl-city-opt-${activeIdx}` : void 0,
													autoComplete: "off",
													"aria-autocomplete": "list",
													"aria-controls": "intl-city-list"
												}), city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: clearCity,
													"aria-label": "Retirer la ville",
													className: "absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
												})]
											}),
											suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												id: "intl-city-list",
												role: "listbox",
												"aria-label": "Villes suggérées",
												className: "absolute z-[500] mt-1 w-full rounded-xl border border-border bg-popover shadow-lg overflow-hidden",
												children: suggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
													id: `intl-city-opt-${i}`,
													role: "option",
													"aria-selected": i === activeIdx,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														tabIndex: -1,
														onMouseDown: (e) => e.preventDefault(),
														onMouseEnter: () => setActiveIdx(i),
														onClick: () => pickCity(s),
														className: `w-full text-left px-3 py-2 text-sm hover:bg-muted ${i === activeIdx ? "bg-muted" : ""}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium text-foreground",
															children: s.name
														}), s.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-muted-foreground",
															children: [", ", s.detail]
														})]
													})
												}, `${s.name}-${s.detail}-${i}`))
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Rayon"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: String(radius),
											onValueChange: (v) => update({ rayon: v === "50" ? null : v }),
											disabled: !city,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												"aria-label": "Rayon",
												className: "md:w-32",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: RADII.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
												value: String(r),
												children: [r, " km"]
											}, r)) })]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-end gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Du"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: start ?? "",
											onChange: (e) => update({ debut: e.target.value || null }),
											className: "w-40",
											"aria-label": "Date de début"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Au"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: "date",
											value: end ?? "",
											onChange: (e) => update({ fin: e.target.value || null }),
											className: "w-40",
											"aria-label": "Date de fin"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-muted-foreground",
											children: "Trier"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: sort,
											onValueChange: (v) => update({ tri: v === "proches" ? "proches" : null }),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												"aria-label": "Trier",
												className: "w-48",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "recentes",
												children: "Plus récentes"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "proches",
												disabled: !canClosest,
												children: canClosest ? "Plus proches" : "Plus proches (choisissez une ville)"
											})] })]
										})]
									}),
									hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "sm",
										onClick: () => setParams(new URLSearchParams(view === "carte" ? { vue: "carte" } : {})),
										children: "Réinitialiser"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								role: "group",
								"aria-label": "Animaux",
								children: SPECIES.map((s) => {
									const on = speciesLabels.includes(s.label);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-pressed": on,
										onClick: () => toggleSpecies(s.label),
										className: `inline-flex min-h-11 items-center rounded-full border px-3 text-xs font-medium transition-colors ${on ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:bg-muted"}`,
										children: s.label
									}, s.key);
								})
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "max-w-6xl mx-auto px-4 md:px-6 pb-10 md:pb-16 space-y-5",
					children: [all === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
						children: [
							0,
							1,
							2
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64 rounded-2xl" }, i))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-foreground",
								"aria-live": "polite",
								children: loadError ? "Comptage indisponible pour le moment" : locating ? `Localisation en cours autour de ${city}…` : `${sorted.length} annonce${sorted.length > 1 ? "s" : ""}${city ? ` à ${radius} km de ${city}` : country ? ` : ${getCountryName(country)}` : world ? " dans tous les pays, France incluse" : " à l'étranger"}`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex rounded-full border border-border p-0.5",
								role: "group",
								"aria-label": "Affichage",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": view === "liste",
									onClick: () => update({ vue: null }),
									className: `inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium ${view === "liste" ? "bg-primary text-primary-foreground" : "text-foreground"}`,
									children: "Liste"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-pressed": view === "carte",
									onClick: () => update({ vue: "carte" }),
									className: `inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium ${view === "carte" ? "bg-primary text-primary-foreground" : "text-foreground"}`,
									children: "Carte"
								})]
							})]
						}),
						loadError === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-destructive",
							children: "Impossible de charger les annonces. Réessayez dans un instant."
						}),
						loadError === "truncated" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-destructive",
							children: "Trop d'annonces pour un comptage complet : la liste n'est pas affichée plutôt que d'être incomplète."
						}),
						cityFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							role: "status",
							className: "text-sm text-muted-foreground",
							children: [
								"Nous n'avons pas pu situer « ",
								city,
								" ». Aucune distance n'est calculée ; retirez la ville ou choisissez une suggestion."
							]
						}),
						city && cityCenter && unlocated > 0 && !pointsPending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								unlocated,
								" annonce",
								unlocated > 1 ? "s" : "",
								" du pays n'",
								unlocated > 1 ? "ont" : "a",
								" pas de lieu situable : non comptée",
								unlocated > 1 ? "s" : "",
								" dans le rayon."
							]
						}),
						view === "carte" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntlMap, {
							points: mapPoints,
							country,
							center: city ? cityCenter : null
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: pointsPending ? "Placement des annonces sur la carte…" : `${located} annonce${located > 1 ? "s" : ""} située${located > 1 ? "s" : ""} sur ${sorted.length}${sorted.length - located > 0 ? `, ${sorted.length - located} lieu${sorted.length - located > 1 ? "x" : ""} à préciser` : ""}. Positions approximatives à l'échelle de la commune.`
						})] }),
						loadError ? null : locating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
							"aria-busy": "true",
							children: [
								0,
								1,
								2
							].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64 rounded-2xl" }, i))
						}) : sorted.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border border-dashed border-border rounded-2xl p-10 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-8 w-8 mx-auto text-muted-foreground mb-3" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-heading text-xl font-medium text-foreground mb-2",
									children: hasFilters ? "Aucune annonce ne correspond à cette recherche" : t("intl_listings.empty_title")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground max-w-md mx-auto",
									children: hasFilters ? "Élargissez le rayon, retirez un filtre ou choisissez un autre pays." : t("intl_listings.empty_body")
								}),
								hasFilters ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-5 rounded-full",
									onClick: () => setParams(new URLSearchParams({ pays: DEST_WORLD })),
									children: "Voir tous les pays, France incluse"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/inscription",
									className: "inline-flex mt-5 items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity",
									children: t("intl_listings.empty_cta")
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
							children: sorted.map((s) => {
								const c = (s.place.city || "").toUpperCase();
								const isMarrakech = c.includes("MARRAKECH") || c.includes("MARRAKESH") || s.place.country === "MA";
								const cover = s.cover_photo_url || s.photos?.[0] || (isMarrakech ? "/assets/fallback-marrakech-ArQ93kRi.webp" : null);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: `/annonces/${s.slug || s.id}`,
									className: "group block rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg transition-shadow",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "aspect-[4/3] bg-muted overflow-hidden",
										children: cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: cover,
											alt: s.title || t("intl_listings.cover_alt"),
											loading: "lazy",
											className: "w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-full h-full flex items-center justify-center text-muted-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-10 w-10 opacity-40" })
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground flex items-center gap-1.5 mb-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3 w-3" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: intlPlaceLabel(s.place) }),
													s.distance != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"· ",
														s.distance < 1 ? "< 1" : Math.round(s.distance),
														" km"
													] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "font-heading text-base font-medium text-foreground line-clamp-2 mb-2",
												children: s.title || t("intl_listings.default_title")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: formatPeriod(s.start_date, s.end_date)
											}),
											isStartedOpenSit({
												status: "published",
												start_date: s.start_date,
												end_date: s.end_date
											}) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs font-medium text-primary",
												"data-testid": "started-sit-notice",
												children: "Garde déjà commencée, arrivée possible en cours de séjour"
											})
										]
									})]
								}, s.id);
							})
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 md:grid-cols-2 max-w-4xl pt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl border border-border bg-card/60 p-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm md:text-base text-foreground",
								children: [
									"Vous vivez à l'étranger et votre maison en France reste vide plusieurs mois\xA0?",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites/francais-etranger-garde-maison-france",
										className: "ml-1 text-primary font-semibold hover:underline underline-offset-4",
										children: "Faire garder sa maison en France pendant son absence"
									}),
									"."
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl border border-border bg-card/60 p-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm md:text-base text-foreground",
								children: [
									"Vous vivez à Bali, Marrakech, Lisbonne ou Miami et cherchez un gardien francophone\xA0?",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/actualites/expat-proprietaire-faire-garder-maison-etranger",
										className: "ml-1 text-primary font-semibold hover:underline underline-offset-4",
										children: "Faire garder sa maison à l'étranger par un Français"
									}),
									"."
								]
							})
						})]
					})]
				})
			]
		})]
	});
}
//#endregion
export { InternationalListings as default };
