import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, l as AlertDialogTrigger, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ConfirmDialog-Bw1PazPn.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Garde-fou unifié pour toutes les actions destructrices de l'espace admin.
*
* Usage :
*   <ConfirmDialog
*     trigger={<Button variant="destructive">Supprimer</Button>}
*     title="Supprimer cet élément ?"
*     description="Cette action est définitive."
*     destructive
*     onConfirm={() => handleDelete()}
*   />
*/
var ConfirmDialog = ({ trigger, title, description, confirmLabel = "Confirmer", cancelLabel = "Annuler", destructive = false, onConfirm }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialog, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTrigger, {
	asChild: true,
	children: trigger
}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: title }), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: cancelLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
	onClick: onConfirm,
	className: destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : void 0,
	children: confirmLabel
})] })] })] });
//#endregion
export { ConfirmDialog as t };
