import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { a as fetchMySitterProfile, i as fetchMyProfile, m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as CircleCheck } from "../_libs/lucide-react38.mjs";
import { t as CloudUpload } from "../_libs/lucide-react47.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as Star } from "../_libs/lucide-react146.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { t as TriangleAlert } from "../_libs/lucide-react156.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, s as DialogTrigger, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { r as storageImageUrl } from "./storageImage-nyidlxFN.mjs";
import { n as logger } from "./logger-Yp1Jdho3.mjs";
import { n as useToast, t as toast$1 } from "./use-toast-KrvZ-dr_.mjs";
import { t as AlmaAvatar } from "./AlmaAvatar-DqH4FO5F.mjs";
import { c as photoFailureMessage, i as compressGalleryFile, l as uploadFailureMetadata, r as compressAvatarFile, t as UNREADABLE_PHOTO_MESSAGE } from "./compressImage-BmVg-5mv.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { t as HOVER_REVEAL } from "./hoverReveal-BCNL0Wbz.mjs";
import { t as validateAvatarFile } from "./validateAvatarFile-CRqIe1WM.mjs";
import { s as normalizeTravelZones } from "./travelZones-0zOOsyxn.mjs";
import { t as galleryPhotoAlt } from "./galleryPhotoAlt-xOOc8LmL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useSitterProfile-DXDLHe4u.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var defaultRandom = () => Math.random().toString(36).slice(2, 8);
/**
* Construit un chemin de stockage unique même si dix fichiers tombent sur la
* même milliseconde : horodatage, index de boucle, suffixe aléatoire.
*/
function buildGalleryPath(userId, fileName, index, suffix) {
	const ext = (fileName.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
	return `${userId}/${Date.now()}-${index}-${suffix}.${ext}`;
}
async function uploadGalleryBatch(userId, files, existingCount, deps) {
	const rand = deps.randomSuffix || defaultRandom;
	const available = Math.max(0, 50 - existingCount);
	const results = [];
	for (let i = 0; i < files.length; i++) {
		const file = files[i];
		if (i >= available) {
			results.push({
				index: i,
				fileName: file.name,
				status: "skipped_limit"
			});
			continue;
		}
		deps.onProgress?.(i, "uploading");
		try {
			const compressed = await deps.compress(file);
			const path = buildGalleryPath(userId, compressed.name || file.name, i, rand());
			await deps.upload(path, compressed);
			const url = deps.publicUrl(path);
			const photoDate = await deps.inferDate(file).catch(() => null);
			const row = await deps.insertRow({
				photo_url: url,
				photo_date: photoDate
			});
			results.push({
				index: i,
				fileName: file.name,
				status: "success",
				row
			});
			deps.onProgress?.(i, "done");
		} catch (err) {
			results.push({
				index: i,
				fileName: file.name,
				status: "error",
				message: err instanceof Error ? err.message : String(err)
			});
			deps.onProgress?.(i, "error");
		}
	}
	return results;
}
/**
* Déduction de la date d'une photo de galerie, sans jamais deviner.
*
* Deux sources, dans l'ordre : la donnée EXIF DateTimeOriginal, puis une date
* lisible dans le nom du fichier. Sans rien, on renvoie null : la date du jour
* n'est jamais un repli.
*/
/** Vérifie la plausibilité (année 1990 à 2100, mois et jour valides). */
function isPlausible(y, m, d) {
	if (y < 1990 || y > 2100) return false;
	if (m < 1 || m > 12) return false;
	if (d < 1 || d > 31) return false;
	const dt = new Date(Date.UTC(y, m - 1, d));
	return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
var pad = (n) => String(n).padStart(2, "0");
/**
* Extrait une date au format YYYY-MM-DD depuis un nom de fichier.
* Motifs couverts : « WhatsApp Image 2023-11-26 at 12.51.08.jpeg »,
* « IMG_20231126 », « PXL_20231126 », « Screenshot 2023-11-26 ».
* Renvoie null si aucune date plausible n'est trouvée.
*/
function photoDateFromFilename(filename) {
	const name = typeof filename === "string" ? filename : "";
	if (!name) return null;
	const sep = name.match(/(?:^|[^\d])(\d{4})[-_.](\d{2})[-_.](\d{2})(?!\d)/);
	if (sep) {
		const [y, m, d] = [
			Number(sep[1]),
			Number(sep[2]),
			Number(sep[3])
		];
		if (isPlausible(y, m, d)) return `${y}-${pad(m)}-${pad(d)}`;
	}
	const compact = name.match(/(?:^|[^\d])(\d{4})(\d{2})(\d{2})(?!\d)/);
	if (compact) {
		const [y, m, d] = [
			Number(compact[1]),
			Number(compact[2]),
			Number(compact[3])
		];
		if (isPlausible(y, m, d)) return `${y}-${pad(m)}-${pad(d)}`;
	}
	return null;
}
/**
* Lit DateTimeOriginal (ou DateTime) dans l'en-tête EXIF d'un JPEG.
* Renvoie YYYY-MM-DD, ou null si absent, illisible ou implausible.
*/
async function photoDateFromExif(file) {
	try {
		const buf = await file.slice(0, 262144).arrayBuffer();
		const view = new DataView(buf);
		if (view.byteLength < 4 || view.getUint16(0) !== 65496) return null;
		let offset = 2;
		while (offset + 4 <= view.byteLength) {
			if (view.getUint8(offset) !== 255) break;
			const marker = view.getUint8(offset + 1);
			const size = view.getUint16(offset + 2);
			if (marker === 225) {
				const app1 = offset + 4;
				if (app1 + 6 > view.byteLength) return null;
				const tiff = app1 + 6;
				if (tiff + 8 > view.byteLength) return null;
				const little = view.getUint16(tiff) === 18761;
				const ifd0 = tiff + view.getUint32(tiff + 4, little);
				const readIfd = (start) => {
					if (start + 2 > view.byteLength) return null;
					const count = view.getUint16(start, little);
					let exifIfd = 0;
					let found = null;
					for (let i = 0; i < count; i++) {
						const entry = start + 2 + i * 12;
						if (entry + 12 > view.byteLength) break;
						const tag = view.getUint16(entry, little);
						if (tag === 34665) exifIfd = tiff + view.getUint32(entry + 8, little);
						if (tag === 36867 || tag === 306) {
							const len = view.getUint32(entry + 4, little);
							const valOff = len > 4 ? tiff + view.getUint32(entry + 8, little) : entry + 8;
							let s = "";
							for (let k = 0; k < len && valOff + k < view.byteLength; k++) {
								const c = view.getUint8(valOff + k);
								if (c === 0) break;
								s += String.fromCharCode(c);
							}
							const m = s.match(/^(\d{4}):(\d{2}):(\d{2})/);
							if (m) {
								const [y, mo, d] = [
									Number(m[1]),
									Number(m[2]),
									Number(m[3])
								];
								if (isPlausible(y, mo, d)) {
									if (tag === 36867) return `${y}-${pad(mo)}-${pad(d)}`;
									found = `${y}-${pad(mo)}-${pad(d)}`;
								}
							}
						}
					}
					if (exifIfd) {
						const nested = readIfd(exifIfd);
						if (nested) return nested;
					}
					return found;
				};
				return readIfd(ifd0);
			}
			if (marker === 216 || marker === 1) offset += 2;
			else offset += 2 + size;
		}
		return null;
	} catch {
		return null;
	}
}
/** EXIF d'abord, nom de fichier ensuite, sinon null. */
async function inferPhotoDate(file) {
	const exif = await photoDateFromExif(file);
	if (exif) return exif;
	return photoDateFromFilename(file.name);
}
var NO_SIT_VALUE = "__none__";
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var animalTypeOptions = [
	{
		value: "chien",
		label: "Chien"
	},
	{
		value: "chat",
		label: "Chat"
	},
	{
		value: "cheval",
		label: "Cheval"
	},
	{
		value: "nac",
		label: "NAC"
	},
	{
		value: "autre",
		label: "Autre"
	}
];
var SitterGallery = () => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [completedSits, setCompletedSits] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [lightboxPhoto, setLightboxPhoto] = (0, import_react.useState)(null);
	const [tiles, setTiles] = (0, import_react.useState)([]);
	const [dragOver, setDragOver] = (0, import_react.useState)(false);
	const inputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const load = async () => {
			const [galleryRes, sitsRes] = await Promise.all([supabase.from("sitter_gallery").select("*").eq("user_id", user.id).order("created_at", { ascending: false }), supabase.from("applications").select("sit_id, sits!applications_sit_id_fkey(id, title)").eq("sitter_id", user.id).eq("status", "accepted")]);
			setPhotos(galleryRes.data || []);
			const sits = (sitsRes.data || []).map((a) => ({
				id: a.sits?.id,
				title: a.sits?.title
			})).filter((s) => s.id && UUID_RE.test(s.id));
			setCompletedSits(sits);
			setLoading(false);
		};
		load();
	}, [user]);
	const handleFiles = (0, import_react.useCallback)(async (selected) => {
		if (!user || selected.length === 0 || uploading) return;
		const images = selected.filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
		if (images.length === 0) return;
		setUploading(true);
		setTiles(images.map((f, i) => ({
			index: i,
			fileName: f.name,
			previewUrl: URL.createObjectURL(f),
			state: "queued"
		})));
		const existingCount = photos.length;
		const results = await uploadGalleryBatch(user.id, images, existingCount, {
			compress: (f) => compressGalleryFile(f),
			upload: async (path, f) => {
				const { error } = await supabase.storage.from("sitter-gallery").upload(path, f, { upsert: false });
				if (error) throw error;
			},
			publicUrl: (path) => supabase.storage.from("sitter-gallery").getPublicUrl(path).data.publicUrl,
			inferDate: (f) => inferPhotoDate(f),
			insertRow: async ({ photo_url, photo_date }) => {
				const { data, error } = await supabase.from("sitter_gallery").insert({
					user_id: user.id,
					photo_url,
					caption: "",
					animal_type: null,
					animal_breed: null,
					city: null,
					photo_date,
					source: "external",
					sit_id: null
				}).select().single();
				if (error) throw error;
				return data;
			},
			onProgress: (index, state) => {
				setTiles((prev) => prev.map((tl) => tl.index === index ? {
					...tl,
					state: state === "done" ? "done" : state
				} : tl));
			}
		});
		applyResults(results, images);
		setUploading(false);
		if (inputRef.current) inputRef.current.value = "";
	}, [
		user,
		uploading,
		photos.length
	]);
	const applyResults = (results, images) => {
		const added = results.filter((r) => r.status === "success").sort((a, b) => b.index - a.index).map((r) => r.row);
		setTiles((prev) => prev.map((tl) => {
			const r = results.find((x) => x.index === tl.index);
			if (!r) return tl;
			if (r.status === "success") return {
				...tl,
				state: "done",
				photo: r.row
			};
			if (r.status === "skipped_limit") return {
				...tl,
				state: "skipped",
				message: "Plafond de 50 photos atteint"
			};
			return {
				...tl,
				state: "error",
				message: r.message
			};
		}));
		if (added.length > 0) setPhotos((prev) => [...added, ...prev]);
		const failed = results.filter((r) => r.status === "error");
		const skipped = results.filter((r) => r.status === "skipped_limit");
		if (added.length > 0) toast.success(added.length === 1 ? "Photo ajoutée à votre galerie" : `${added.length} photos ajoutées à votre galerie`);
		if (skipped.length > 0) toast.warning(`Plafond de 50 photos atteint : ${skipped.length} fichier${skipped.length > 1 ? "s" : ""} non ajouté${skipped.length > 1 ? "s" : ""}.`);
		for (const f of failed) {
			const src = images[f.index];
			logger.error("SitterGallery upload failed", {
				error: f.message,
				file: f.fileName
			});
			trackEvent("sitter_gallery_upload_failed", { metadata: {
				ext: f.fileName.split(".").pop()?.toLowerCase() || "unknown",
				size_kb: src ? Math.round(src.size / 1024) : 0,
				reason: f.message === "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie." ? "file_unreadable" : (f.message || "unknown").replace(/[^\p{L}\p{N} .,:_-]/gu, "").slice(0, 120)
			} });
			if (f.message === "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie.") toast.error(UNREADABLE_PHOTO_MESSAGE, { id: "gallery-photo-unreadable" });
			else toast.error(`${f.fileName} : ${t("upload.photo_failed")}`);
		}
	};
	const patchPhoto = async (id, patch) => {
		setPhotos((prev) => prev.map((p) => p.id === id ? {
			...p,
			...patch
		} : p));
		setTiles((prev) => prev.map((tl) => tl.photo?.id === id ? {
			...tl,
			photo: {
				...tl.photo,
				...patch
			}
		} : tl));
		const { error } = await supabase.from("sitter_gallery").update(patch).eq("id", id);
		if (error) toast.error("Détail non enregistré, réessayez dans un instant.");
	};
	const handleDelete = async (photo) => {
		const urlParts = photo.photo_url.split("/sitter-gallery/");
		if (urlParts[1]) await supabase.storage.from("sitter-gallery").remove([urlParts[1]]);
		await supabase.from("sitter_gallery").delete().eq("id", photo.id);
		setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
		setTiles((prev) => prev.filter((tl) => tl.photo?.id !== photo.id));
		toast.success("Photo supprimée.");
	};
	const handleSetAsMain = async (photo) => {
		if (!user) return;
		const { error } = await supabase.from("profiles").update({ avatar_url: photo.photo_url }).eq("id", user.id);
		if (error) {
			toast.error("Impossible de définir cette photo comme principale.");
			return;
		}
		toast.success("Photo principale mise à jour.");
		window.dispatchEvent(new Event("profile:avatar-changed"));
	};
	const closeDialog = (open) => {
		setDialogOpen(open);
		if (!open) {
			tiles.forEach((tl) => URL.revokeObjectURL(tl.previewUrl));
			setTiles([]);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground text-sm py-8 text-center",
		children: "Chargement..."
	});
	const remaining = Math.max(0, 50 - photos.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl font-bold",
						children: "Ma galerie"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [photos.length, "/50 photos · Vous avec des animaux, votre quotidien, vos expériences de garde : c'est ce que les propriétaires regardent en premier."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground mt-1",
						children: "Vos photos ne sont visibles que par les membres connectés de Guardiens. Elles n'apparaissent pas dans les moteurs de recherche."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
					open: dialogOpen,
					onOpenChange: closeDialog,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							className: "gap-1.5",
							disabled: photos.length >= 50,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Ajouter des photos"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
						className: "max-w-2xl max-h-[85vh] overflow-y-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Ajouter des photos" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Déposez plusieurs photos d'un coup. Elles partent immédiatement, vous pourrez les décrire ensuite si vous le souhaitez." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									role: "button",
									tabIndex: 0,
									"aria-label": "Déposer des photos ou parcourir vos fichiers",
									onClick: () => inputRef.current?.click(),
									onKeyDown: (e) => {
										if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
									},
									onDragOver: (e) => {
										e.preventDefault();
										setDragOver(true);
									},
									onDragLeave: () => setDragOver(false),
									onDrop: (e) => {
										e.preventDefault();
										setDragOver(false);
										handleFiles(Array.from(e.dataTransfer.files || []));
									},
									className: `flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border bg-muted/30"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, {
											className: "h-6 w-6 text-muted-foreground",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium",
											children: "Glissez vos photos ici, ou cliquez pour les choisir"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												"Sélection multiple possible (touche Maj). JPG ou PNG, redimensionnées automatiquement. ",
												remaining,
												" emplacement",
												remaining > 1 ? "s" : "",
												" restant",
												remaining > 1 ? "s" : "",
												"."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											ref: inputRef,
											type: "file",
											accept: "image/*",
											multiple: true,
											className: "sr-only",
											onChange: (e) => void handleFiles(Array.from(e.target.files || []))
										})
									]
								}),
								tiles.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-3",
									children: tiles.map((tile) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-3 rounded-lg border border-border p-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: tile.previewUrl,
												alt: "",
												className: "h-full w-full object-cover"
											}), (tile.state === "queued" || tile.state === "uploading") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "absolute inset-0 flex items-center justify-center bg-background/70",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
													className: "h-4 w-4 animate-spin",
													"aria-hidden": "true"
												})
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "truncate text-xs text-muted-foreground",
													children: tile.fileName
												}),
												tile.state === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "flex items-center gap-1.5 text-xs text-destructive",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
														className: "h-3.5 w-3.5",
														"aria-hidden": "true"
													}), tile.message === "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie." ? "Pour envoyer cette photo, enregistrez-la d'abord sur votre téléphone (option Télécharger de votre application photos), puis choisissez-la depuis la Galerie." : "Envoi impossible pour " + tile.fileName + ". Réessayez dans un instant."]
												}),
												tile.state === "skipped" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted-foreground",
													children: tile.message
												}),
												tile.state === "done" && tile.photo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs",
															children: "Légende (facultatif)"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
															rows: 2,
															defaultValue: tile.photo.caption || "",
															placeholder: "Ex : Luna, golden retriever, 2 semaines à Annecy",
															onBlur: (e) => {
																const v = e.target.value.trim();
																if (v !== (tile.photo?.caption || "")) patchPhoto(tile.photo.id, { caption: v });
															}
														})] }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-xs",
																children: "Type d'animal"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																value: tile.photo.animal_type || "",
																onValueChange: (v) => void patchPhoto(tile.photo.id, { animal_type: v || null }),
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Choisir" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: animalTypeOptions.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																	value: o.value,
																	children: o.label
																}, o.value)) })]
															})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-xs",
																children: "Race"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																defaultValue: tile.photo.animal_breed || "",
																placeholder: "Golden Retriever",
																onBlur: (e) => {
																	const v = e.target.value.trim();
																	if (v !== (tile.photo?.animal_breed || "")) patchPhoto(tile.photo.id, { animal_breed: v || null });
																}
															})] })]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "grid grid-cols-2 gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-xs",
																children: "Ville"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																defaultValue: tile.photo.city || "",
																placeholder: "Annecy",
																onBlur: (e) => {
																	const v = e.target.value.trim();
																	if (v !== (tile.photo?.city || "")) patchPhoto(tile.photo.id, { city: v || null });
																}
															})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
																className: "text-xs",
																children: "Date"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																type: "month",
																value: (tile.photo.photo_date || "").slice(0, 7),
																onChange: (e) => {
																	const v = e.target.value;
																	patchPhoto(tile.photo.id, { photo_date: /^\d{4}-\d{2}$/.test(v) ? `${v}-01` : null });
																}
															})] })]
														}),
														completedSits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
															className: "text-xs",
															children: "Lier à une garde Guardiens"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
															value: tile.photo.sit_id || NO_SIT_VALUE,
															onValueChange: (v) => {
																const sitId = v === NO_SIT_VALUE ? null : v;
																patchPhoto(tile.photo.id, {
																	sit_id: sitId,
																	source: sitId ? "guardiens" : "external"
																});
															},
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Aucune (expérience passée)" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: NO_SIT_VALUE,
																children: "Aucune (expérience passée)"
															}), completedSits.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
																value: s.id,
																children: s.title
															}, s.id))] })]
														})] })
													]
												})
											]
										})]
									}, tile.index))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									className: "w-full",
									onClick: () => closeDialog(false),
									disabled: uploading,
									children: uploading ? "Envoi en cours..." : "Terminer"
								})
							]
						})]
					})]
				})]
			}),
			photos.length > 0 && photos.length < 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground",
				children: photos.length === 1 ? "Bon début. Les propriétaires choisissent plus souvent les gardiens qui montrent plusieurs instants : ajoutez deux ou trois photos (animaux gardés, quotidien, balades)." : `Votre galerie compte ${photos.length} photos. Quatre photos ou plus donnent une vraie confiance : ajoutez encore ${4 - photos.length} instant${photos.length === 3 ? "" : "s"}.`
			}),
			photos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-center py-12 text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-10 w-10 mx-auto mb-3 opacity-30" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "Un gardien avec des photos est choisi, un gardien sans photo ne l'est presque jamais. Ajoutez plusieurs instants : vous avec des animaux, votre quotidien, vos expériences de garde."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-3 gap-3",
				children: photos.map((photo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "group relative aspect-square rounded-xl overflow-hidden cursor-pointer",
					onClick: () => setLightboxPhoto(photo),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: storageImageUrl(photo.photo_url, {
								width: 306,
								height: 306
							}),
							alt: galleryPhotoAlt(photo),
							className: "w-full h-full object-cover transition-transform group-hover:scale-105"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium ${photo.source === "guardiens" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`,
							children: photo.source === "guardiens" ? "Guardiens" : "Expérience passée"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-white text-xs line-clamp-2",
								children: photo.caption
							}), (photo.city || photo.photo_date) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-white/70 text-xs mt-0.5",
								children: [photo.city, photo.photo_date].filter(Boolean).join(" · ")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `absolute top-2 right-2 flex gap-1 ${HOVER_REVEAL}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: (e) => {
									e.stopPropagation();
									handleSetAsMain(photo);
								},
								className: "p-1.5 rounded-full bg-background/90 text-foreground hover:bg-background",
								title: "Définir comme photo principale",
								"aria-label": "Définir comme photo principale",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: (e) => {
									e.stopPropagation();
									handleDelete(photo);
								},
								className: "p-1.5 rounded-full bg-destructive/80 text-destructive-foreground",
								title: "Supprimer",
								"aria-label": "Supprimer la photo",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
							})]
						})
					]
				}, photo.id))
			}),
			lightboxPhoto && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!lightboxPhoto,
				onOpenChange: () => setLightboxPhoto(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-2xl p-0 overflow-hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "sr-only",
							children: lightboxPhoto.caption || "Photo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "sr-only",
							children: "Aperçu agrandi de la photo de la galerie."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: storageImageUrl(lightboxPhoto.photo_url, {
									width: 1600,
									height: 1600,
									resize: "contain"
								}),
								alt: galleryPhotoAlt(lightboxPhoto),
								className: "w-full max-h-[70vh] object-contain bg-black"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setLightboxPhoto(null),
								className: "absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-sm",
									children: lightboxPhoto.caption
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs text-muted-foreground",
									children: [
										lightboxPhoto.animal_type && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize",
											children: lightboxPhoto.animal_type
										}),
										lightboxPhoto.animal_breed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", lightboxPhoto.animal_breed] }),
										lightboxPhoto.city && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", lightboxPhoto.city] }),
										lightboxPhoto.photo_date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", lightboxPhoto.photo_date] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${lightboxPhoto.source === "guardiens" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`,
									children: lightboxPhoto.source === "guardiens" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3" }), " Guardiens"] }) : "Expérience passée"
								})
							]
						})
					]
				})
			})
		]
	});
};
var TONE_LABEL = {
	chaleureux: "Chaleureux",
	professionnel: "Professionnel",
	concis: "Concis"
};
function GenerateBioButton({ onPick }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [step, setStep] = (0, import_react.useState)("form");
	const [drafts, setDrafts] = (0, import_react.useState)([]);
	const [experience, setExperience] = (0, import_react.useState)("");
	const [animals, setAnimals] = (0, import_react.useState)("");
	const [motivation, setMotivation] = (0, import_react.useState)("");
	const [availability, setAvailability] = (0, import_react.useState)("");
	const [style, setStyle] = (0, import_react.useState)("");
	const canSubmit = experience.trim().length >= 5 && animals.trim().length >= 3 && motivation.trim().length >= 5;
	const reset = () => {
		setStep("form");
		setDrafts([]);
	};
	const submit = async () => {
		setStep("loading");
		try {
			const { data, error } = await supabase.functions.invoke("generate-bio-drafts", { body: { answers: {
				experience,
				animals,
				motivation,
				availability,
				style
			} } });
			if (error) throw error;
			if (data?.error) throw new Error(data.error);
			setDrafts(data?.drafts || []);
			setStep("drafts");
		} catch (e) {
			const status = e?.context?.status ?? e?.status;
			const description = status === 402 ? "Les crédits IA sont épuisés pour le moment, réessayez plus tard." : status === 429 ? "Trop de demandes en même temps, réessayez dans un instant." : e?.message || "Réessayez plus tard.";
			toast$1({
				title: "Génération impossible",
				description,
				variant: "destructive"
			});
			setStep("form");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "outline",
		size: "sm",
		onClick: () => {
			reset();
			setOpen(true);
		},
		className: "gap-2 text-primary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatar, { size: 24 }), "Générer ma bio avec Alma"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-2xl max-h-[85vh] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Alma vous prépare 3 brouillons de bio" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Répondez en quelques mots, Alma propose 3 versions. Vous choisissez celle qui vous ressemble." })] }),
				step === "form" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Votre expérience avec les animaux (en quelques mots)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: experience,
								onChange: (e) => setExperience(e.target.value),
								placeholder: "Ex : j'ai eu 2 chiens et 1 chat pendant 15 ans",
								maxLength: 200
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Animaux que vous êtes à l'aise de garder" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: animals,
								onChange: (e) => setAnimals(e.target.value),
								placeholder: "Ex : chiens calmes, chats, petits NAC",
								maxLength: 200
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Pourquoi vous voulez devenir gardien" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								value: motivation,
								onChange: (e) => setMotivation(e.target.value),
								placeholder: "Ex : besoin de coupures dans mon télétravail, j'adore la compagnie des animaux",
								rows: 3,
								maxLength: 400
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Vos disponibilités habituelles ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal text-xs",
								children: "(optionnel)"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: availability,
								onChange: (e) => setAvailability(e.target.value),
								placeholder: "Ex : week-ends et vacances scolaires",
								maxLength: 150
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, { children: ["Quelque chose à ajouter sur vous ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground font-normal text-xs",
								children: "(optionnel)"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: style,
								onChange: (e) => setStyle(e.target.value),
								placeholder: "Ex : ancienne aide-vétérinaire, retraitée, photographe amateur",
								maxLength: 200
							})]
						})
					]
				}),
				step === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center py-16 gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }), " Alma prépare 3 brouillons…"]
				}),
				step === "drafts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [drafts.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border p-3 space-y-2 hover:border-primary transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold uppercase tracking-wide text-primary",
								children: TONE_LABEL[d.tone]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "default",
								onClick: () => {
									onPick(d.text);
									setOpen(false);
									toast$1({
										title: "Bio insérée",
										description: "Vous pouvez encore la modifier librement."
									});
								},
								children: "Utiliser"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm whitespace-pre-wrap",
							children: d.text
						})]
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => setStep("form"),
						children: "← Modifier mes réponses"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [step === "form" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setOpen(false),
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: submit,
					disabled: !canSubmit,
					children: "Générer"
				})] }), step === "drafts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setOpen(false),
					children: "Fermer"
				})] })
			]
		})
	})] });
}
var defaultData = {
	first_name: "",
	last_name: "",
	city: "",
	postal_code: "",
	country: "FR",
	bio: "",
	avatar_url: "",
	motivation: "",
	sitter_type: "",
	accompanied_by: "",
	smoker: null,
	availability_during: "",
	lifestyle: [],
	animal_types: [],
	experience_years: "",
	references_text: "",
	has_license: null,
	has_vehicle: null,
	vehicle_type: "",
	geographic_radius: null,
	travel_zones: null,
	min_duration: 3,
	max_duration: 21,
	availability_dates: [],
	is_available: false,
	min_stay_duration: "flexible",
	preferred_frequency: "flexible",
	min_notice: "asap",
	preferred_periods: [],
	preferred_environments: [],
	strict_rules_ok: null,
	prefer_visitors: null,
	farm_animals_ok: null,
	preferences_notes: "",
	meeting_preference: [],
	handover_preference: "",
	languages: [],
	interests: [],
	other_passions: [],
	life_pace: "",
	household_composition: [],
	special_animal_skills: [],
	work_during_sit: "",
	sensitivities: [],
	skill_categories: [],
	available_for_help: false,
	helps_with: "",
	pro_specialty: "",
	certifications: [],
	competences: [],
	travels_with_children: null,
	travels_with_own_animals: null,
	demanding_breeds_ok: null,
	indoor_cats_only: null
};
function useSitterProfile() {
	const { user, refreshProfile } = useAuth();
	const { toast } = useToast();
	const [data, setData] = (0, import_react.useState)(defaultData);
	const [pastAnimals, setPastAnimals] = (0, import_react.useState)([]);
	const [sitterProfileId, setSitterProfileId] = (0, import_react.useState)(null);
	const [lastSyncedAt, setLastSyncedAt] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const [emailVerified, setEmailVerified] = (0, import_react.useState)(false);
	const [hasFirstActivity, setHasFirstActivity] = (0, import_react.useState)(false);
	const fetchData = (0, import_react.useCallback)(async (opts) => {
		if (!user) return;
		if (!opts?.silent) setLoading(true);
		setLoadError(null);
		let profileRes;
		let sitterRes;
		try {
			[profileRes, sitterRes] = await Promise.all([fetchMyProfile(user.id, { fresh: true }), fetchMySitterProfile(user.id, { fresh: true })]);
			if (profileRes.error) throw profileRes.error;
			if (sitterRes.error) throw sitterRes.error;
		} catch (err) {
			logger.error("Failed to load sitter profile", { error: String(err) });
			setLoadError("Impossible de charger votre profil. Vérifiez votre connexion.");
			if (!opts?.silent) setLoading(false);
			return;
		}
		const p = profileRes.data;
		const s = sitterRes.data;
		setHasFirstActivity((p?.completed_sits_count ?? 0) > 0);
		const merged = {
			first_name: p?.first_name || "",
			last_name: p?.last_name || "",
			city: p?.city || "",
			postal_code: p?.postal_code || "",
			country: p?.country || "FR",
			latitude: p?.latitude ?? null,
			longitude: p?.longitude ?? null,
			bio: p?.bio || "",
			avatar_url: p?.avatar_url || "",
			motivation: s?.motivation || "",
			sitter_type: s?.sitter_type || "",
			accompanied_by: s?.accompanied_by || "",
			smoker: s?.smoker ?? null,
			availability_during: s?.availability_during || "",
			lifestyle: s?.lifestyle || [],
			animal_types: s?.animal_types || [],
			experience_years: s?.experience_years || "",
			references_text: s?.references_text || "",
			has_license: s?.has_license ?? null,
			has_vehicle: s?.has_vehicle ?? null,
			vehicle_type: s?.vehicle_type || "",
			geographic_radius: s?.geographic_radius ?? null,
			travel_zones: normalizeTravelZones(s?.travel_zones),
			min_duration: s?.min_duration || 3,
			max_duration: s?.max_duration || 21,
			availability_dates: s?.availability_dates || [],
			is_available: s?.is_available || false,
			strict_rules_ok: s?.strict_rules_ok ?? null,
			min_stay_duration: s?.min_stay_duration || "flexible",
			preferred_frequency: s?.preferred_frequency || "flexible",
			min_notice: s?.min_notice || "asap",
			preferred_periods: s?.preferred_periods || [],
			preferred_environments: s?.preferred_environments || [],
			prefer_visitors: s?.prefer_visitors ?? null,
			farm_animals_ok: s?.farm_animals_ok ?? null,
			preferences_notes: s?.preferences_notes || "",
			meeting_preference: s?.meeting_preference || [],
			handover_preference: s?.handover_preference || "",
			languages: s?.languages || [],
			interests: s?.interests || [],
			other_passions: s?.other_passions || [],
			life_pace: s?.life_pace || "",
			household_composition: s?.household_composition || [],
			special_animal_skills: s?.special_animal_skills || [],
			work_during_sit: s?.work_during_sit || "",
			sensitivities: s?.sensitivities || [],
			skill_categories: p?.skill_categories || [],
			available_for_help: p?.available_for_help || false,
			helps_with: p?.helps_with || "",
			pro_specialty: p?.pro_specialty || "",
			certifications: p?.certifications || [],
			competences: s?.competences || [],
			travels_with_children: s?.travels_with_children ?? null,
			travels_with_own_animals: s?.travels_with_own_animals ?? null,
			demanding_breeds_ok: s?.demanding_breeds_ok ?? null,
			indoor_cats_only: s?.indoor_cats_only ?? null,
			dog_sizes_accepted: s?.dog_sizes_accepted || [],
			own_animals: s?.own_animals || [],
			guard_experience: s?.guard_experience || ""
		};
		setData(merged);
		setLastSyncedAt([p?.updated_at, s?.updated_at].filter((value) => Boolean(value)).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null);
		if (s) {
			setSitterProfileId(s.id);
			const { data: animals } = await supabase.from("past_animals").select("*").eq("sitter_profile_id", s.id);
			setPastAnimals(animals?.map((a) => ({
				id: a.id,
				species: a.species,
				name: a.name,
				breed: a.breed || void 0,
				photo_url: a.photo_url || void 0
			})) || []);
		} else {
			setSitterProfileId(null);
			setPastAnimals([]);
		}
		if (!opts?.silent) setLoading(false);
	}, [user]);
	(0, import_react.useEffect)(() => {
		fetchData();
	}, [fetchData]);
	(0, import_react.useEffect)(() => {
		if (!(!!user && !!data.postal_code && /^\d{5}$/.test(data.postal_code) && !!data.city && (data.latitude == null || data.longitude == null))) return;
		let cancelled = false;
		(async () => {
			try {
				const res = await fetch(`https://geo.api.gouv.fr/communes?codePostal=${data.postal_code}&fields=nom,centre&limit=20`);
				if (!res.ok) return;
				const arr = await res.json();
				const match = arr.find((c) => c.nom.toLowerCase() === data.city.toLowerCase()) || arr[0];
				if (!match?.centre?.coordinates || cancelled) return;
				const [lng, lat] = match.centre.coordinates;
				const { error } = await supabase.from("profiles").update({
					latitude: lat,
					longitude: lng
				}).eq("id", user.id);
				if (!error && !cancelled) setData((prev) => ({
					...prev,
					latitude: lat,
					longitude: lng
				}));
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		user,
		data.postal_code,
		data.city,
		data.latitude,
		data.longitude
	]);
	const [completion, setCompletion] = (0, import_react.useState)(0);
	const refreshCompletion = (0, import_react.useCallback)(async () => {
		if (!user) return;
		const { data: row } = await fetchMyProfile(user.id, { fresh: true });
		setCompletion(row?.profile_completion || 0);
	}, [user]);
	(0, import_react.useEffect)(() => {
		refreshCompletion();
	}, [refreshCompletion]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const authUser = (await supabase.auth.getSession?.())?.data?.session?.user ?? null;
			if (!cancelled) setEmailVerified(!!authUser?.email_confirmed_at);
		})();
		return () => {
			cancelled = true;
		};
	}, [user]);
	return {
		data,
		pastAnimals,
		loading,
		saving,
		sitterProfileId,
		lastSyncedAt,
		saveStep: (0, import_react.useCallback)(async (stepData) => {
			if (!user) return false;
			setSaving(true);
			const previousData = data;
			const newData = {
				...data,
				...stepData
			};
			setData(newData);
			try {
				const profileFields = [
					"first_name",
					"last_name",
					"city",
					"postal_code",
					"country",
					"latitude",
					"longitude",
					"bio",
					"avatar_url",
					"skill_categories",
					"available_for_help",
					"helps_with",
					"pro_specialty",
					"certifications"
				];
				const profileUpdate = {};
				profileFields.forEach((f) => {
					if (f in stepData) profileUpdate[f] = stepData[f];
				});
				if ("country" in profileUpdate) profileUpdate.country = (profileUpdate.country || "").trim() || null;
				if (Object.keys(profileUpdate).length > 0) {
					const { error } = await supabase.from("profiles").update(profileUpdate).eq("id", user.id);
					if (error) throw error;
				}
				const sitterFields = [
					"motivation",
					"sitter_type",
					"accompanied_by",
					"smoker",
					"availability_during",
					"lifestyle",
					"animal_types",
					"experience_years",
					"references_text",
					"has_license",
					"has_vehicle",
					"vehicle_type",
					"geographic_radius",
					"travel_zones",
					"min_duration",
					"max_duration",
					"availability_dates",
					"is_available",
					"strict_rules_ok",
					"prefer_visitors",
					"farm_animals_ok",
					"preferences_notes",
					"meeting_preference",
					"handover_preference",
					"languages",
					"interests",
					"competences",
					"life_pace",
					"household_composition",
					"special_animal_skills",
					"work_during_sit",
					"sensitivities",
					"min_stay_duration",
					"preferred_frequency",
					"min_notice",
					"preferred_periods",
					"preferred_environments",
					"dog_sizes_accepted",
					"demanding_breeds_ok",
					"indoor_cats_only",
					"own_animals",
					"guard_experience",
					"travels_with_children",
					"travels_with_own_animals"
				];
				const sitterUpdate = {};
				sitterFields.forEach((f) => {
					if (f in stepData) sitterUpdate[f] = stepData[f];
				});
				if ("travel_zones" in sitterUpdate) sitterUpdate.travel_zones = normalizeTravelZones(sitterUpdate.travel_zones);
				if (Object.keys(sitterUpdate).length > 0) {
					if (sitterProfileId) {
						const { error } = await supabase.from("sitter_profiles").update(sitterUpdate).eq("id", sitterProfileId);
						if (error) throw error;
					} else {
						const { data: newProfile, error } = await supabase.from("sitter_profiles").insert({
							...sitterUpdate,
							user_id: user.id
						}).select("id").single();
						if (error) throw error;
						if (newProfile) setSitterProfileId(newProfile.id);
					}
					if ("is_available" in sitterUpdate && !!sitterUpdate.is_available !== !!previousData.is_available) trackEvent("sitter_availability_toggled", {
						source: "profile",
						metadata: {
							on: !!sitterUpdate.is_available,
							source: "profile"
						}
					});
				}
				await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
				await fetchData({ silent: true });
				await refreshCompletion();
				await refreshProfile();
				toast({
					title: "Sauvegardé",
					description: "Vos modifications ont été enregistrées."
				});
				return true;
			} catch (error) {
				logger.error("Failed to save sitter profile", { error: String(error) });
				setData(previousData);
				toast({
					variant: "destructive",
					title: "Erreur",
					description: "Impossible de sauvegarder."
				});
				return false;
			} finally {
				setSaving(false);
			}
		}, [
			user,
			data,
			sitterProfileId,
			fetchData,
			refreshCompletion,
			refreshProfile,
			toast
		]),
		addPastAnimal: (0, import_react.useCallback)(async (animal) => {
			if (!user) return;
			let profileId = sitterProfileId;
			if (!profileId) {
				const { data: created, error: createErr } = await supabase.from("sitter_profiles").insert({ user_id: user.id }).select("id").single();
				if (createErr || !created) {
					toast({
						variant: "destructive",
						title: "Erreur",
						description: "Impossible de créer votre profil gardien."
					});
					return;
				}
				profileId = created.id;
				setSitterProfileId(profileId);
			}
			const { data: created, error } = await supabase.from("past_animals").insert({
				sitter_profile_id: profileId,
				species: animal.species,
				name: animal.name,
				photo_url: animal.photo_url || null,
				breed: animal.breed || null
			}).select().single();
			if (error || !created) {
				toast({
					variant: "destructive",
					title: "Erreur",
					description: "Impossible d'ajouter cet animal."
				});
				return;
			}
			setPastAnimals((prev) => [...prev, {
				id: created.id,
				species: created.species,
				name: created.name,
				breed: created.breed || void 0,
				photo_url: created.photo_url || void 0
			}]);
			toast({
				title: "Animal ajouté",
				description: `${created.name} a été ajouté à vos expériences.`
			});
		}, [
			user,
			sitterProfileId,
			toast
		]),
		removePastAnimal: (0, import_react.useCallback)(async (id) => {
			await supabase.from("past_animals").delete().eq("id", id);
			setPastAnimals((prev) => prev.filter((a) => a.id !== id));
		}, []),
		uploadAvatar: (0, import_react.useCallback)(async (file) => {
			if (!user) return null;
			const traceFailure = (stage, error) => {
				trackEvent("avatar_upload_failed", { metadata: {
					...uploadFailureMetadata(file, stage, error),
					surface: "sitter_profile"
				} });
			};
			trackEvent("avatar_file_selected", { metadata: {
				ext: file.name.split(".").pop()?.toLowerCase() || "unknown",
				size_kb: Math.round(file.size / 1024),
				surface: "sitter_profile"
			} });
			const check = validateAvatarFile(file);
			if (check.ok === false) {
				traceFailure("validate", check.reason);
				toast({
					variant: "destructive",
					title: "Photo refusée",
					description: check.reason
				});
				return null;
			}
			let toUpload;
			try {
				toUpload = await compressAvatarFile(file);
			} catch (err) {
				logger.error("Sitter avatar compression failed", { error: String(err) });
				traceFailure("compress", err);
				toast({
					variant: "destructive",
					title: "Photo de profil",
					description: photoFailureMessage(err, "Impossible de traiter cette image.")
				});
				return null;
			}
			const ext = toUpload.name.split(".").pop() || "jpg";
			const path = `${user.id}/avatar-${Date.now()}.${ext}`;
			const { error } = await supabase.storage.from("avatars").upload(path, toUpload, {
				upsert: false,
				contentType: toUpload.type
			});
			if (error) {
				traceFailure("upload", error);
				toast({
					variant: "destructive",
					title: "Erreur",
					description: "Impossible de télécharger la photo."
				});
				return null;
			}
			const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
			const publicUrl = urlData.publicUrl;
			const nextData = {
				...data,
				avatar_url: publicUrl
			};
			const { error: updateError } = await supabase.from("profiles").update({ avatar_url: publicUrl }).eq("id", user.id);
			if (updateError) {
				logger.error("Failed to persist sitter avatar", { error: String(updateError) });
				traceFailure("persist", updateError);
				toast({
					variant: "destructive",
					title: "Erreur",
					description: "Photo envoyée mais non sauvegardée."
				});
				return null;
			}
			setData(nextData);
			await supabase.rpc("calculate_profile_completion", { p_user_id: user.id });
			await refreshCompletion();
			await refreshProfile();
			return publicUrl;
		}, [
			user,
			toast,
			data,
			refreshCompletion,
			refreshProfile
		]),
		completion,
		loadError,
		reload: () => fetchData(),
		emailVerified,
		hasFirstActivity
	};
}
//#endregion
export { SitterGallery as n, useSitterProfile as r, GenerateBioButton as t };
