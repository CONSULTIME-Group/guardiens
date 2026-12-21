import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { O as walkDurationLabel, P as walkWordCount, a as WALK_LEASHES, b as memberWalkErrors, c as WALK_SHAPE_LABELS, d as draftFromMemberWalk, g as fetchMyMemberWalks, i as WALK_FOREST_LEASH_NOTE, j as walkPlaceSubLabel, k as walkErrorMessage, n as WALK_DISTANCE_LABELS, o as WALK_LEASH_LABELS, p as emptyMemberWalk, r as WALK_DURATIONS, s as WALK_SHAPES, t as WALK_DISTANCE_BANDS, w as saveMemberWalk, x as memberWalkPayload, y as fetchStartPlaces } from "./walks-BlicACT3.mjs";
import { i as useKeysEnabled } from "./useKeysGrades-Bz7u7-47.mjs";
import { t as geocodeCity } from "./geocode--nw7k58q.mjs";
import { t as MissionPhotoUpload } from "./MissionPhotoUpload-TtwFGMmd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ShareWalk-DVac_uCd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Lot CLE5b2a (09/12/2026, maquette « Partager une balade » du canevas CLE4 et
* CLE5, GO de Jérémie) : un membre partage une balade, depuis le guide d'une
* ville (?ville=<slug du guide>) ou après une garde (?garde=<annonce>).
* Aucun tracé ni position du téléphone : un départ choisi dans les lieux du
* guide, sinon posé sur la carte. Reprise d'une balade à corriger :
* ?modifier=<id>. Enregistrement par walk_save_member, puis relecture.
*/
var WalkStartMap = lazyWithRetry(() => import("./WalkStartMap-DbkiUwg3.mjs"), "WalkStartMap");
var PLACES_SHOWN = 5;
function Chip({ selected, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-pressed": selected,
		className: `min-h-11 rounded-full border px-4 text-sm transition-colors ${selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card text-foreground hover:border-primary/50"}`,
		children
	});
}
function ShareWalk() {
	const [params] = useSearchParams();
	const navigate = useNavigate$1();
	const { user } = useAuth();
	const keys = useKeysEnabled();
	const [ctx, setCtx] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(emptyMemberWalk);
	const [places, setPlaces] = (0, import_react.useState)([]);
	const [showAll, setShowAll] = (0, import_react.useState)(false);
	const [otherPlace, setOtherPlace] = (0, import_react.useState)(false);
	const [center, setCenter] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [serverError, setServerError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const guideParam = params.get("ville");
	const sitParam = params.get("garde");
	const editParam = params.get("modifier");
	(0, import_react.useEffect)(() => {
		let alive = true;
		(async () => {
			if (editParam) {
				const w = (await fetchMyMemberWalks()).find((x) => x.id === editParam && (x.status === "a_corriger" || x.status === "en_relecture"));
				if (!alive) return;
				if (!w) {
					setLoadError("Cette balade a déjà été relue.");
					return;
				}
				setDraft(draftFromMemberWalk(w));
				setCtx({
					city: w.city,
					guideSlug: w.guide_slug,
					sitId: w.source_sit_id,
					walkId: w.id,
					reviewNote: w.status === "a_corriger" ? w.review_note : null
				});
				return;
			}
			if (sitParam) {
				const { data } = await supabase.from("sits").select("id, city").eq("id", sitParam).maybeSingle();
				if (!alive) return;
				if (!data?.city) {
					setLoadError("Cette garde est introuvable.");
					return;
				}
				setCtx({
					city: data.city,
					guideSlug: null,
					sitId: sitParam,
					walkId: null,
					reviewNote: null
				});
				return;
			}
			if (guideParam) {
				const { data } = await supabase.from("city_guides").select("slug, city").eq("slug", guideParam).eq("published", true).maybeSingle();
				if (!alive) return;
				const g = data;
				if (!g) {
					setLoadError("Ce guide de ville est introuvable.");
					return;
				}
				setCtx({
					city: g.city,
					guideSlug: g.slug,
					sitId: null,
					walkId: null,
					reviewNote: null
				});
				return;
			}
			setLoadError("Ouvrez ce formulaire depuis le guide d'une ville ou après une garde.");
		})();
		return () => {
			alive = false;
		};
	}, [
		editParam,
		sitParam,
		guideParam
	]);
	(0, import_react.useEffect)(() => {
		if (!ctx) return;
		let alive = true;
		fetchStartPlaces(ctx.city).then((list) => {
			if (!alive) return;
			setPlaces(list);
			if (list.length === 0) setOtherPlace(true);
			if (draft.startPlaceId == null && draft.startLat != null) setOtherPlace(true);
		});
		return () => {
			alive = false;
		};
	}, [ctx]);
	(0, import_react.useEffect)(() => {
		if (!otherPlace || center || !ctx) return;
		if (draft.startLat != null && draft.startLng != null) {
			setCenter([draft.startLat, draft.startLng]);
			return;
		}
		if (places[0]) {
			setCenter([places[0].latitude, places[0].longitude]);
			return;
		}
		geocodeCity(ctx.city).then((g) => {
			if (g) setCenter([g.lat, g.lng]);
		});
	}, [
		otherPlace,
		center,
		places,
		ctx,
		draft.startLat,
		draft.startLng
	]);
	const shown = (0, import_react.useMemo)(() => showAll ? places : places.slice(0, PLACES_SHOWN), [places, showAll]);
	const set = (patch) => {
		setDraft((d) => ({
			...d,
			...patch
		}));
		setServerError(null);
	};
	const submit = async () => {
		if (!ctx) return;
		const found = memberWalkErrors(draft);
		setErrors(found);
		if (found.length > 0) return;
		setSaving(true);
		try {
			await saveMemberWalk(memberWalkPayload(draft, ctx.city, ctx.guideSlug), ctx.sitId, ctx.walkId);
			setSent(true);
			try {
				trackEvent("walk_shared", { metadata: {
					source: ctx.sitId ? "garde" : "guide",
					start_from_guide: !!draft.startPlaceId,
					photos: draft.photos.length,
					edit: !!ctx.walkId
				} });
			} catch {}
		} catch (e) {
			setServerError(walkErrorMessage(e));
		} finally {
			setSaving(false);
		}
	};
	const back = ctx?.guideSlug ? `/guides/${ctx.guideSlug}` : ctx?.sitId ? `/sits/${ctx.sitId}` : "/dashboard";
	if (loadError) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl px-4 py-10 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Partager une balade",
				description: "Partagez une balade avec les membres du coin.",
				noindex: true,
				nofollow: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-heading text-xl font-semibold",
				children: loadError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				className: "mt-4 min-h-11",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/guides",
					children: "Voir les guides de ville"
				})
			})
		]
	});
	if (!ctx) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-6 text-muted-foreground",
		children: "Chargement…"
	});
	if (sent) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl space-y-4 px-4 py-10",
		"data-testid": "walk-share-sent",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Balade envoyée",
				description: "Votre balade est en relecture.",
				noindex: true,
				nofollow: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-heading text-2xl font-semibold",
				children: "Merci, votre balade est en relecture"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[15px] leading-relaxed text-foreground",
				children: [
					"L'équipe la relit, puis elle rejoint le guide de ",
					ctx.city,
					". Un message vous prévient dès sa mise en ligne."
				]
			}),
			keys.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-primary",
				children: "+10 points une fois publiée."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "min-h-11",
				onClick: () => navigate(back),
				children: "Continuer"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl space-y-5 px-4 pb-12 pt-5",
		"data-testid": "walk-share-form",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
				title: "Partager une balade",
				description: "Partagez une balade avec les membres du coin.",
				noindex: true,
				nofollow: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-[#8A5D3B]",
						children: ctx.sitId ? `Après votre garde à ${ctx.city}` : `Guide de ${ctx.city}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl font-semibold",
						children: "Une balade à partager ?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Elle rejoint le guide de ",
							ctx.city,
							" après une relecture de l'équipe."
						]
					})
				]
			}),
			ctx.reviewNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "status",
				className: "rounded-xl border border-[#E4D3BF] bg-[#F6EFE6] p-3 text-sm",
				"data-testid": "walk-review-note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Le mot de l'équipe :" }),
					" ",
					ctx.reviewNote
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-2",
				"aria-invalid": errors.includes("start"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: places.length > 0 ? `D'où part-elle ? Les lieux du guide de ${ctx.city}` : "D'où part-elle ? Un lieu public"
					}),
					shown.map((p) => {
						const checked = draft.startPlaceId === p.id && !otherPlace;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: `flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 ${checked ? "border-primary bg-primary/10" : "border-border bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "walk-start",
								checked,
								onChange: () => {
									setOtherPlace(false);
									set({
										startPlaceId: p.id,
										startLabel: p.name,
										startLat: p.latitude,
										startLng: p.longitude
									});
								},
								className: "h-5 w-5 accent-primary"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-col",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: p.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: walkPlaceSubLabel(p)
								})]
							})]
						}, p.id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-x-6",
						"data-testid": "walk-place-links",
						children: [places.length > PLACES_SHOWN && !showAll && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "min-h-11 text-sm font-semibold text-primary",
							onClick: () => setShowAll(true),
							children: [
								"Voir les ",
								places.length - PLACES_SHOWN,
								" autres lieux"
							]
						}), places.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 text-sm font-semibold text-primary",
							onClick: () => {
								setOtherPlace(true);
								set({
									startPlaceId: null,
									startLabel: "",
									startLat: null,
									startLng: null
								});
							},
							"data-testid": "walk-other-place",
							children: "Un autre lieu public"
						})]
					}),
					otherPlace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1 text-sm font-semibold",
								children: ["Le nom du lieu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: draft.startLabel,
									maxLength: 80,
									onChange: (e) => set({ startLabel: e.target.value }),
									placeholder: "Parking, place, entrée d'un chemin",
									className: "min-h-12 rounded-xl border border-border bg-background px-3 text-base font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Touchez la carte pour placer le départ : un lieu public, à plus de 300 m ",
									ctx.sitId ? "du logement gardé et " : "",
									"de chez vous."
								]
							}),
							center && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-[200px] rounded-xl bg-muted" }),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalkStartMap, {
									center,
									point: draft.startLat != null && draft.startLng != null ? [draft.startLat, draft.startLng] : null,
									onPick: (lat, lng) => set({
										startLat: lat,
										startLng: lng
									}),
									height: 200
								})
							})
						]
					}),
					errors.includes("start") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: "Choisissez le point de départ de la balade."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-semibold",
				children: [
					"Son nom",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: draft.name,
						maxLength: 80,
						onChange: (e) => set({ name: e.target.value }),
						placeholder: "Du Rosaire aux jardins de Fourvière",
						className: "min-h-12 rounded-xl border border-border bg-background px-3 text-base font-normal",
						"aria-invalid": errors.includes("name"),
						"data-testid": "walk-name"
					}),
					errors.includes("name") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm font-normal text-destructive",
						children: [
							"Donnez un nom à la balade, ",
							6,
							" caractères au moins."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				"aria-invalid": errors.includes("duration"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: "Durée"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_DURATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.durationMin === d,
							onClick: () => set({ durationMin: d }),
							children: walkDurationLabel(d)
						}, d))
					}),
					errors.includes("duration") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-destructive",
						children: "Choisissez une durée."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				"aria-invalid": errors.includes("distance"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: "Distance, à peu près"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_DISTANCE_BANDS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.distanceBand === b,
							onClick: () => set({ distanceBand: draft.distanceBand === b ? null : b }),
							children: WALK_DISTANCE_LABELS[b]
						}, b))
					}),
					errors.includes("distance") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-destructive",
						children: "Choisissez une distance."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				"aria-invalid": errors.includes("shape"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: "Le parcours"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_SHAPES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.shape === s,
							onClick: () => set({ shape: draft.shape === s ? null : s }),
							children: WALK_SHAPE_LABELS[s]
						}, s))
					}),
					errors.includes("shape") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-destructive",
						children: "Choisissez boucle ou aller-retour."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-sm font-semibold",
						children: "Le chien"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: WALK_LEASHES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
							selected: draft.leash === l,
							onClick: () => set({ leash: l }),
							children: WALK_LEASH_LABELS[l]
						}, l))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [WALK_FOREST_LEASH_NOTE, " La fiche le rappelle d'elle-même."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: draft.water,
							onChange: (e) => set({ water: e.target.checked }),
							className: "h-5 w-5 accent-primary"
						}), "Point d'eau sur le parcours"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: draft.shade,
							onChange: (e) => set({ shade: e.target.checked }),
							className: "h-5 w-5 accent-primary"
						}), "De l'ombre une bonne partie du chemin"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-semibold",
				children: [
					"En deux phrases",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 4,
						value: draft.body,
						maxLength: 600,
						onChange: (e) => set({ body: e.target.value }),
						placeholder: "Le chemin, la montée, le coin où le chien aime s'arrêter, les chaussures à prévoir.",
						className: "rounded-xl border border-border bg-background px-3 py-2 text-base font-normal leading-relaxed",
						"aria-invalid": errors.includes("body"),
						"data-testid": "walk-body"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-normal text-muted-foreground",
						children: [
							draft.body.trim().length,
							" / ",
							150,
							" caractères et ",
							walkWordCount(draft.body),
							" / ",
							25,
							" mots au moins. Les numéros et les liens sont retirés à l'envoi."
						]
					}),
					errors.includes("body") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm font-normal text-destructive",
						children: [
							"Décrivez la balade en deux phrases au moins : ",
							150,
							" caractères et ",
							25,
							" mots."
						]
					})
				]
			}),
			user?.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold",
						children: [
							"Une photo, si vous en avez (",
							3,
							" au plus)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissionPhotoUpload, {
						userId: user.id,
						photos: draft.photos,
						onChange: (photos) => set({ photos }),
						onUploadingChange: setUploading,
						maxPhotos: 3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "La photo est réenregistrée à l'envoi, sa position GPS en est retirée."
					})
				]
			}),
			serverError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: serverError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "min-h-11 w-full",
						onClick: submit,
						disabled: saving || uploading,
						"data-testid": "walk-submit",
						children: saving ? "Envoi…" : "Envoyer en relecture"
					}),
					keys.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm text-primary",
						children: "+10 points une fois publiée. Un message vous prévient dès sa mise en ligne."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						className: "min-h-11 w-full",
						onClick: () => navigate(back),
						children: "Plus tard"
					})
				]
			})
		]
	});
}
//#endregion
export { ShareWalk as default };
