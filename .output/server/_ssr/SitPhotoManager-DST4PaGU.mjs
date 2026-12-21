import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as Check } from "../_libs/lucide-react31.mjs";
import { t as Image } from "../_libs/lucide-react89.mjs";
import { t as Info } from "../_libs/lucide-react91.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { i as TooltipTrigger, n as TooltipContent, r as TooltipProvider, t as Tooltip } from "./tooltip-qyu3b7-h.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { t as readFunctionErrorBody } from "./functionErrorBody-Ils-zmmI.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as compressImageFile } from "./compressImage-BmVg-5mv.mjs";
import { t as pickPlaceCover } from "./coverPriority-Db9UEXY-.mjs";
import { n as getImageDimensions, t as appendPropertyPhoto } from "./uploadOwnerPhoto-DaTg5DAI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitPhotoManager-DST4PaGU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* SitPhotoManager, gestion intégrée des photos & couverture sur la fiche annonce owner.
*
* Périmètre :
*  - Affiche les photos de la galerie propriétaire (`owner_gallery`).
*  - Permet de définir la photo de couverture de CETTE annonce (sit.cover_photo_url).
*    Cette photo est utilisée dans les listes / résultats de recherche / partage.
*  - Permet d'uploader de nouvelles photos directement depuis la fiche
*    (compression + bucket property-photos + insert owner_gallery).
*  - Lien direct vers la galerie complète pour réorganiser / supprimer en masse.
*
* Source de vérité = `owner_gallery`. Le hero immersif `SitImmersiveContent`
* reste branché sur `property.photos` (autre bataille).
*/
var SitPhotoManager = ({ sitId, ownerId, initialCoverPhotoUrl, initialGallery, onCoverChange, disabled = false }) => {
	const { toast } = useToast();
	const [gallery, setGallery] = (0, import_react.useState)(initialGallery);
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(initialCoverPhotoUrl);
	const [savingCover, setSavingCover] = (0, import_react.useState)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [suggesting, setSuggesting] = (0, import_react.useState)(false);
	const [suggestion, setSuggestion] = (0, import_react.useState)(null);
	const effectiveCover = coverUrl || pickPlaceCover(gallery) || null;
	const SESSION_SCORES_KEY = `__sitPhotoScores_${sitId}`;
	const PERSIST_KEY = `sitPhotoSuggest:${sitId}`;
	const TTL_MS = 864e5;
	const getGalleryFingerprint = () => gallery.map((p) => p.photo_url).sort().join("|");
	const readPersisted = () => {
		try {
			const raw = localStorage.getItem(PERSIST_KEY);
			if (!raw) return null;
			const parsed = JSON.parse(raw);
			if (!parsed?.at || Date.now() - parsed.at > TTL_MS) return null;
			return parsed;
		} catch {
			return null;
		}
	};
	const writePersisted = (best) => {
		try {
			localStorage.setItem(PERSIST_KEY, JSON.stringify({
				fingerprint: getGalleryFingerprint(),
				at: Date.now(),
				best
			}));
		} catch {}
	};
	const getSessionScores = () => {
		const w = window;
		if (!w[SESSION_SCORES_KEY]) w[SESSION_SCORES_KEY] = /* @__PURE__ */ new Map();
		return w[SESSION_SCORES_KEY];
	};
	const handleSuggestBest = async () => {
		if (disabled) return;
		if (suggesting || gallery.length === 0) return;
		const fingerprint = getGalleryFingerprint();
		const persisted = readPersisted();
		if (persisted && persisted.fingerprint === fingerprint) {
			if (persisted.best.url === effectiveCover) {
				toast({
					title: "Votre couverture est déjà la meilleure",
					description: `Score : ${persisted.best.score}/100 (analyse récente).`
				});
				return;
			}
			setSuggestion(persisted.best);
			return;
		}
		setSuggesting(true);
		setSuggestion(null);
		try {
			const CLIENT_CAP = 6;
			const sessionScores = getSessionScores();
			const sample = gallery.slice(0, CLIENT_CAP);
			const toAnalyze = sample.filter((p) => !sessionScores.get(p.photo_url));
			let fresh = [];
			if (toAnalyze.length > 0) {
				const { data, error } = await supabase.functions.invoke("analyze-photo-quality", { body: {
					imageUrls: toAnalyze.map((p) => p.photo_url),
					persist: true
				} });
				if (error) {
					const code = (await readFunctionErrorBody(error)).code ?? data?.code;
					if (code === "DAILY_QUOTA_REACHED") {
						toast({
							variant: "destructive",
							title: "Quota d'analyses atteint",
							description: "Vous avez atteint le nombre d'analyses IA autorisées aujourd'hui. Revenez demain."
						});
						return;
					}
					if (code === "AI_RATE_LIMITED") {
						toast({
							variant: "destructive",
							title: "Service IA saturé",
							description: "Réessayez dans quelques instants."
						});
						return;
					}
					throw error;
				}
				fresh = (Array.isArray(data?.results) ? data.results : []).filter((r) => r && typeof r.score === "number").map((r) => ({
					url: r.url,
					score: r.score,
					summary: r.summary
				}));
				for (const r of fresh) sessionScores.set(r.url, r);
			}
			const scored = sample.map((p) => sessionScores.get(p.photo_url)).filter((r) => !!r);
			if (scored.length === 0) {
				toast({
					variant: "destructive",
					title: "Analyse indisponible",
					description: "Impossible d'analyser vos photos pour le moment."
				});
				return;
			}
			scored.sort((a, b) => b.score - a.score);
			const best = scored[0];
			writePersisted(best);
			if (best.url === effectiveCover) {
				toast({
					title: "Votre couverture est déjà la meilleure",
					description: `Score qualité : ${best.score}/100.`
				});
				return;
			}
			setSuggestion(best);
		} catch (e) {
			console.warn("analyze-photo-quality indisponible", e);
			toast({
				variant: "destructive",
				title: "Analyse indisponible",
				description: "Impossible d'analyser vos photos pour le moment. Réessayez dans quelques minutes."
			});
		} finally {
			setSuggesting(false);
		}
	};
	const applySuggestion = async () => {
		if (!suggestion) return;
		await handleSetCover(suggestion.url);
		setSuggestion(null);
	};
	const handleSetCover = async (url) => {
		if (disabled) return;
		if (savingCover) return;
		const previous = coverUrl;
		setCoverUrl(url);
		setSavingCover(url);
		const { error } = await supabase.from("sits").update({ cover_photo_url: url }).eq("id", sitId).eq("user_id", ownerId);
		setSavingCover(null);
		if (error) {
			setCoverUrl(previous);
			toast({
				variant: "destructive",
				title: "Couverture non enregistrée",
				description: "Réessayez dans un instant."
			});
			return;
		}
		onCoverChange?.(url);
		toast({ title: "Photo de couverture mise à jour" });
	};
	const handleUpload = async (files) => {
		if (disabled) return;
		if (!files || files.length === 0) return;
		if (gallery.length + files.length > 30) {
			toast({
				variant: "destructive",
				title: "Limite atteinte",
				description: "Votre galerie ne peut pas dépasser 30 photos."
			});
			return;
		}
		setUploading(true);
		const inserted = [];
		try {
			for (const file of Array.from(files)) try {
				const compressed = await compressImageFile(file, 5, 1200);
				const dims = await getImageDimensions(compressed);
				const ext = (compressed.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
				const path = `${ownerId}/owner-gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
				const { error: upErr } = await supabase.storage.from("property-photos").upload(path, compressed);
				if (upErr) throw upErr;
				const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
				const photo_url = urlData.publicUrl;
				const nextPosition = gallery.length + inserted.length;
				const { data: row, error: insErr } = await supabase.from("owner_gallery").insert({
					user_id: ownerId,
					photo_url,
					position: nextPosition,
					width: dims.width || null,
					height: dims.height || null
				}).select("id, photo_url, category").single();
				if (insErr) throw insErr;
				await appendPropertyPhoto(ownerId, photo_url);
				inserted.push(row);
			} catch {}
			if (inserted.length > 0) {
				setGallery((prev) => [...prev, ...inserted]);
				toast({
					title: `${inserted.length} photo${inserted.length > 1 ? "s" : ""} ajoutée${inserted.length > 1 ? "s" : ""}`,
					description: "Cliquez sur une photo pour en faire la couverture de l'annonce."
				});
			}
		} finally {
			setUploading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "sit-photo-manager-title",
		className: "mb-6 rounded-2xl border border-border bg-card p-5 md:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3 mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "sit-photo-manager-title",
					className: "text-lg font-semibold flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5 text-primary" }), " Photos & couverture"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "La photo de couverture apparaît dans les résultats de recherche et lors d'un partage. Cliquez sur une photo pour la définir comme couverture. Les photos de votre lieu de vie rassurent les gardiens autant que celles de vos animaux : une annonce qui en montre remonte dans leur classement."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [gallery.length >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleSuggestBest,
							disabled: suggesting || disabled,
							"aria-describedby": "suggest-best-rgpd",
							className: cn("inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 text-primary px-3 py-1.5 text-sm font-medium hover:bg-primary/10 transition-colors", suggesting && "opacity-60 pointer-events-none"),
							children: suggesting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Analyse…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4" }), " Suggérer la meilleure"] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipProvider, {
							delayDuration: 150,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tooltip, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Informations sur l'analyse IA des photos",
									className: "inline-flex items-center justify-center h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "h-3.5 w-3.5" })
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent, {
								side: "bottom",
								className: "max-w-xs text-xs leading-relaxed",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									id: "suggest-best-rgpd",
									children: "En cliquant sur « Suggérer la meilleure », vos photos sont envoyées à un modèle d'IA partenaire (Google Gemini, via la passerelle Lovable AI) pour analyser leur pertinence comme couverture d'annonce. Aucune photo n'est conservée par le modèle. Vous restez seul décisionnaire de la photo retenue."
								})
							})] })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							multiple: true,
							accept: "image/*",
							className: "sr-only",
							disabled: uploading || disabled,
							onChange: (e) => {
								handleUpload(e.target.files);
								e.target.value = "";
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium cursor-pointer hover:bg-accent transition-colors", (uploading || disabled) && "opacity-60 pointer-events-none"),
							children: uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Envoi…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Ajouter des photos"] })
						})]
					})]
				})]
			}),
			suggestion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 rounded-xl border border-primary/30 bg-primary/5 p-3 flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: storageImageUrl(suggestion.url, {
							width: 80,
							height: 64
						}),
						alt: "",
						className: "h-16 w-20 rounded-md object-cover border border-border"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium text-foreground",
							children: [
								"Couverture suggérée, score qualité ",
								suggestion.score,
								"/100"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: suggestion.summary
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setSuggestion(null),
							children: "Ignorer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: applySuggestion,
							disabled: !!savingCover || disabled,
							children: "Appliquer"
						})]
					})
				]
			}),
			gallery.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground font-medium mb-1",
						children: "Aucune photo dans votre galerie"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground mb-4",
						children: "Une annonce avec photos reçoit en moyenne plus de candidatures."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							multiple: true,
							accept: "image/*",
							className: "sr-only",
							disabled,
							onChange: (e) => {
								handleUpload(e.target.files);
								e.target.value = "";
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: cn("inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm font-medium cursor-pointer hover:bg-primary/90", disabled && "opacity-60 pointer-events-none"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Ajouter mes premières photos"]
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2",
				children: gallery.map((p) => {
					const isCover = effectiveCover === p.photo_url;
					const isSaving = savingCover === p.photo_url;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => handleSetCover(p.photo_url),
						disabled: isSaving || disabled,
						"aria-label": isCover ? "Photo de couverture actuelle" : "Définir comme photo de couverture",
						"aria-pressed": isCover,
						className: cn("group relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 transition-all", isCover ? "border-primary ring-2 ring-primary/30" : "border-transparent hover:border-primary/50"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: storageImageUrl(p.photo_url, {
									width: 160,
									height: 120
								}),
								alt: "",
								loading: "lazy",
								className: "w-full h-full object-cover"
							}),
							isCover && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute bottom-0 inset-x-0 bg-primary text-primary-foreground text-[10px] font-medium py-0.5 px-1 flex items-center justify-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3 w-3 fill-current" }), " Couverture"]
							}),
							!isCover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bg-background text-foreground text-[10px] font-medium px-2 py-1 rounded-full shadow flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3" }), " Définir"]
								})
							}),
							isSaving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-0 bg-background/60 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin text-primary" })
							})
						]
					}, p.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					gallery.length,
					" / 30 photo",
					gallery.length > 1 ? "s" : "",
					" dans votre galerie"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/owner-profile?from=sit:${sitId}#galerie`,
					className: "text-primary hover:underline",
					children: "Réorganiser ou supprimer mes photos →"
				})]
			})
		]
	});
};
//#endregion
export { SitPhotoManager as t };
