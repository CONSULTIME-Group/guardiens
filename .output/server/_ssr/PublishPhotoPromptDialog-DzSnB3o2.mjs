import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as PUBLISH_PHOTO_PROMPT_TIPS, l as publishPhotoPromptTitle, n as PUBLISH_PHOTO_PROMPT_ANYWAY_LABEL, r as PUBLISH_PHOTO_PROMPT_BODY, t as PUBLISH_PHOTO_PROMPT_ADD_LABEL } from "./publishPhotoPrompt-BqQvJ__h.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PublishPhotoPromptDialog-DzSnB3o2.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Confirmation affichée quand le logement rattaché à l'annonce porte moins de
* trois photos, ou trois photos sans que le logement y soit visible (lot
* PHOTO1). Jamais bloquante : « Publier ainsi » publie sans autre question,
* « Ajouter des photos » ramène à l'ajout de photos.
*/
var PublishPhotoPromptDialog = ({ open, onOpenChange, photoCount, gap, onAddPhotos, onPublishAnyway }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
	open,
	onOpenChange,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		className: "sm:max-w-md",
		"data-testid": "publish-photo-prompt",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "font-heading text-lg",
				children: publishPhotoPromptTitle(photoCount, gap)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
				className: "text-sm",
				children: PUBLISH_PHOTO_PROMPT_BODY
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-sm text-muted-foreground sm:text-left",
				children: PUBLISH_PHOTO_PROMPT_TIPS
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "min-h-[44px]",
					onClick: onAddPhotos,
					children: PUBLISH_PHOTO_PROMPT_ADD_LABEL
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "min-h-[44px]",
					onClick: onPublishAnyway,
					children: PUBLISH_PHOTO_PROMPT_ANYWAY_LABEL
				})]
			})
		]
	})
});
//#endregion
export { PublishPhotoPromptDialog as t };
