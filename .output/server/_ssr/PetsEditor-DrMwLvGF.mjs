import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { t as lazyWithRetry } from "./lazyWithRetry-B5uZHtWX.mjs";
import { t as PawPrint } from "../_libs/lucide-react120.mjs";
import { t as Plus } from "../_libs/lucide-react124.mjs";
import { t as SquarePen } from "../_libs/lucide-react145.mjs";
import { t as Trash2 } from "../_libs/lucide-react153.mjs";
import { r as runAfterFirstPaint } from "./bootSchedule-CmmYdXCF.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CbzTPVQZ.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { o as petSpeciesLabel } from "./petLabels-DCdS3d38.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { r as listFormDraftKeys } from "./formDraft-B7qg1WCV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PetsEditor-DrMwLvGF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var loadPetForm = () => import("./PetForm-byCy47Hv.mjs");
var PetForm = lazyWithRetry(loadPetForm, "PetForm");
var PetsEditor = ({ propertyId, onChange }) => {
	(0, import_react.useEffect)(() => {
		runAfterFirstPaint(() => {
			loadPetForm().catch(() => {});
		}, 4e3);
	}, []);
	const qc = useQueryClient();
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [formDirty, setFormDirty] = (0, import_react.useState)(false);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(null);
	const petsQuery = useQuery({
		queryKey: ["pets-editor", propertyId],
		queryFn: async () => {
			const { data, error } = await supabase.from("pets").select("*").eq("property_id", propertyId).order("name");
			if (error) throw error;
			const pets = data ?? [];
			onChange?.(pets);
			return pets;
		},
		enabled: !!propertyId
	});
	const pets = petsQuery.data ?? [];
	const restoredRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (restoredRef.current || petsQuery.isLoading) return;
		const keys = listFormDraftKeys(`pet-form:${propertyId}:`);
		if (keys.length === 0) return;
		restoredRef.current = true;
		const petId = keys[0].split(":").pop();
		setEditing(pets.find((p) => p.id === petId) ?? null);
		setDialogOpen(true);
	}, [
		petsQuery.isLoading,
		pets,
		propertyId
	]);
	const openAdd = () => {
		setEditing(null);
		setDialogOpen(true);
	};
	const openEdit = (p) => {
		setEditing(p);
		setDialogOpen(true);
	};
	const handleSubmit = async (values) => {
		const payload = {
			property_id: propertyId,
			name: values.name.trim(),
			species: values.species,
			breed: values.breed?.trim() || "",
			age: values.age ?? null,
			character: values.character?.trim() || "",
			special_needs: values.special_needs?.trim() || "",
			photo_url: values.photo_url ?? null
		};
		if (editing) {
			const { error } = await supabase.from("pets").update(payload).eq("id", editing.id);
			if (error) {
				toast.error("Impossible de mettre à jour l'animal");
				return;
			}
			toast.success("Animal mis à jour");
		} else {
			const { error } = await supabase.from("pets").insert(payload);
			if (error) {
				toast.error("Impossible d'ajouter l'animal");
				return;
			}
			toast.success("Animal ajouté");
		}
		setDialogOpen(false);
		setEditing(null);
		await qc.invalidateQueries({ queryKey: ["pets-editor", propertyId] });
		await qc.invalidateQueries({ queryKey: ["my-pets"] });
	};
	const handleDelete = async () => {
		if (!confirmDelete) return;
		const { error } = await supabase.from("pets").delete().eq("id", confirmDelete.id);
		if (error) {
			toast.error("Impossible de retirer l'animal");
			return;
		}
		toast.success("Animal retiré");
		setConfirmDelete(null);
		await qc.invalidateQueries({ queryKey: ["pets-editor", propertyId] });
		await qc.invalidateQueries({ queryKey: ["my-pets"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			pets.length === 0 && !petsQuery.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-dashed border-border p-4 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PawPrint, { className: "h-6 w-6 text-muted-foreground mx-auto mb-2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Aucun animal renseigné pour ce logement."
				})]
			}),
			pets.map((pet) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 rounded-xl border border-border p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
						className: "h-11 w-11",
						children: [pet.photo_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							src: pet.photo_url,
							alt: pet.name,
							className: "object-cover"
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: pet.name.slice(0, 1).toUpperCase() })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium truncate",
							children: [
								pet.name,
								petSpeciesLabel(pet.species) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground font-normal",
									children: [" · ", petSpeciesLabel(pet.species)]
								}),
								pet.breed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground font-normal",
									children: [", ", pet.breed]
								}) : null
							]
						}), (pet.age || pet.character) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground truncate",
							children: [pet.age ? `${pet.age} an${pet.age > 1 ? "s" : ""}` : null, pet.character].filter(Boolean).join(" · ")
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						onClick: () => openEdit(pet),
						"aria-label": `Modifier ${pet.name}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePen, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						onClick: () => setConfirmDelete(pet),
						"aria-label": `Retirer ${pet.name}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
					})
				]
			}, pet.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				onClick: openAdd,
				className: "w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-2" }), " Ajouter un animal"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: dialogOpen,
				onOpenChange: (o) => {
					if (!o && formDirty) return;
					setDialogOpen(o);
					if (!o) setEditing(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-lg",
					onPointerDownOutside: (e) => {
						if (formDirty) e.preventDefault();
					},
					onInteractOutside: (e) => {
						if (formDirty) e.preventDefault();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: editing ? "Modifier l'animal" : "Ajouter un animal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Ces informations aideront les gardiens à mieux préparer leur venue." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-64 rounded-md bg-muted/40 animate-pulse",
							"aria-hidden": "true"
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PetForm, {
							initialValues: editing ?? void 0,
							draftKey: `pet-form:${propertyId}:${editing?.id ?? "new"}`,
							onDirtyChange: setFormDirty,
							onSubmit: handleSubmit,
							onCancel: () => {
								setFormDirty(false);
								setDialogOpen(false);
								setEditing(null);
							},
							submitLabel: editing ? "Enregistrer" : "Ajouter"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!confirmDelete,
				onOpenChange: (o) => {
					if (!o) setConfirmDelete(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Retirer cet animal ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "L'animal sera retiré de votre liste. Cette action est définitive." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: handleDelete,
					children: "Retirer"
				})] })] })
			})
		]
	});
};
//#endregion
export { PetsEditor as t };
