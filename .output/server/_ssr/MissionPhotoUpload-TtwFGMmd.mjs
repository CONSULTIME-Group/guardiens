import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as ImagePlus } from "../_libs/lucide-react88.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as X } from "../_libs/lucide-react167.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { a as compressImageFile, l as uploadFailureMetadata } from "./compressImage-BmVg-5mv.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { t as Progress } from "./progress-BP7Z0Kcp.mjs";
import { t as HOVER_REVEAL } from "./hoverReveal-BCNL0Wbz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MissionPhotoUpload-TtwFGMmd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ACCEPTED = ".jpg,.jpeg,.png,.webp";
/** Plafond par défaut. Le formulaire projet le relève explicitement. */
var DEFAULT_MAX_PHOTOS = 3;
var MissionPhotoUpload = ({ userId, photos, onChange, onUploadingChange, onUploadError, maxPhotos }) => {
	const MAX_PHOTOS = maxPhotos ?? DEFAULT_MAX_PHOTOS;
	const { toast } = useToast();
	const { t } = useTranslation();
	const inputRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(0);
	const handleFiles = async (files) => {
		if (!files || !files.length) return;
		const remaining = MAX_PHOTOS - photos.length;
		if (remaining <= 0) {
			toast({
				title: "Maximum atteint",
				description: `Vous pouvez ajouter ${MAX_PHOTOS} photos maximum.`,
				variant: "destructive"
			});
			return;
		}
		setUploading(true);
		onUploadingChange?.(true);
		setProgress(0);
		const toProcess = Math.min(files.length, remaining);
		const newUrls = [];
		for (let i = 0; i < toProcess; i++) {
			const file = files[i];
			if (!file.type.startsWith("image/")) continue;
			let stage = "compress";
			try {
				setProgress(Math.round(i / toProcess * 80));
				const compressed = await compressImageFile(file, .3, 1200);
				stage = "upload";
				const ext = compressed.name.split(".").pop() || "webp";
				const path = `${userId}/${safeUUID()}.${ext}`;
				setProgress(Math.round((i + .5) / toProcess * 80));
				const { error } = await supabase.storage.from("mission-photos").upload(path, compressed);
				if (error) throw error;
				const { data: urlData } = supabase.storage.from("mission-photos").getPublicUrl(path);
				newUrls.push(urlData.publicUrl);
				setProgress(Math.round((i + 1) / toProcess * 100));
			} catch (err) {
				trackEvent("mission_photo_upload_failed", { metadata: uploadFailureMetadata(file, stage, err) });
				toast({
					title: t("upload.photo_failed"),
					variant: "destructive"
				});
				onUploadError?.();
			}
		}
		if (newUrls.length) onChange([...photos, ...newUrls]);
		setUploading(false);
		onUploadingChange?.(false);
		setProgress(0);
		if (inputRef.current) inputRef.current.value = "";
	};
	const handleRemove = (index) => {
		onChange(photos.filter((_, i) => i !== index));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [photos.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-24 h-24 rounded-lg overflow-hidden border border-border group",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: url,
						alt: "",
						className: "w-full h-full object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => handleRemove(i),
						className: `absolute top-1 right-1 w-6 h-6 rounded-full bg-background/80 flex items-center justify-center ${HOVER_REVEAL}`,
						"aria-label": "Retirer la photo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" })
					})]
				}, url)), photos.length < MAX_PHOTOS && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => inputRef.current?.click(),
					disabled: uploading,
					className: "w-24 h-24 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors",
					children: uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px]",
						children: "Ajouter"
					})] })
				})]
			}),
			uploading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
				value: progress,
				className: "h-2"
			}),
			photos.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					photos.length,
					"/",
					MAX_PHOTOS,
					" photos"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: inputRef,
				type: "file",
				accept: ACCEPTED,
				multiple: true,
				className: "hidden",
				onChange: (e) => handleFiles(e.target.files)
			})
		]
	});
};
//#endregion
export { MissionPhotoUpload as t };
