import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { o as useTranslation } from "./react-DN1aXhBb.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as Camera } from "../_libs/lucide-react26.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { t as Badge } from "./badge-BkDxt5Of.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { n as AvatarFallback, r as AvatarImage, t as Avatar } from "./avatar-CNkpB1gL.mjs";
import { i as compressGalleryFile, l as uploadFailureMetadata } from "./compressImage-BmVg-5mv.mjs";
import "../_i18n-ns_upload-Ub4lVG8p.mjs";
import { a as stringType, i as objectType, n as enumType, r as literalType, t as coerce } from "../_libs/zod.mjs";
import { t as safeUUID } from "./uuid-DJIradAG.mjs";
import { a as writeFormDraft, i as readFormDraft, n as getFormDraftSavedAt, t as clearFormDraft } from "./formDraft-B7qg1WCV.mjs";
import { t as makePlainTextPasteHandler } from "./pastePlainText-Cia1LGIx.mjs";
import { t as DraftStatus } from "./DraftStatus-zQPObY1r.mjs";
import { t as BreedAutocompleteInput } from "./BreedAutocompleteInput-Dqh5Gjwj.mjs";
import { n as useForm, t as u } from "../_libs/@hookform/resolvers~PetForm-byCy47Hv+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PetForm-byCy47Hv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var petSchema = objectType({
	name: stringType().trim().min(2, "Nom trop court").max(30, "Nom trop long"),
	species: enumType([
		"dog",
		"cat",
		"horse",
		"bird",
		"rodent",
		"fish",
		"reptile",
		"farm_animal",
		"nac"
	], { errorMap: () => ({ message: "Espèce requise" }) }),
	breed: stringType().trim().max(50).optional().or(literalType("")),
	age: coerce.number().int().min(0).max(60).optional().nullable(),
	character: stringType().trim().max(300).optional().or(literalType("")),
	special_needs: stringType().trim().max(500).optional().or(literalType("")),
	photo_url: stringType().nullable().optional()
});
var SPECIES_OPTIONS = [
	{
		value: "dog",
		label: "Chien"
	},
	{
		value: "cat",
		label: "Chat"
	},
	{
		value: "horse",
		label: "Cheval"
	},
	{
		value: "bird",
		label: "Oiseau"
	},
	{
		value: "rodent",
		label: "Rongeur"
	},
	{
		value: "fish",
		label: "Poisson"
	},
	{
		value: "reptile",
		label: "Reptile"
	},
	{
		value: "farm_animal",
		label: "Animal de ferme"
	},
	{
		value: "nac",
		label: "NAC"
	}
];
var PetForm = ({ initialValues, onSubmit, onCancel, submitLabel = "Enregistrer", draftKey, onDirtyChange }) => {
	const { user } = useAuth();
	const { t } = useTranslation();
	const fileRef = (0, import_react.useRef)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [draftRestored, setDraftRestored] = (0, import_react.useState)(false);
	const baseValues = () => ({
		name: initialValues?.name ?? "",
		species: initialValues?.species ?? "dog",
		breed: initialValues?.breed ?? "",
		age: initialValues?.age ?? null,
		character: initialValues?.character ?? "",
		special_needs: initialValues?.special_needs ?? "",
		photo_url: initialValues?.photo_url ?? null
	});
	const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm({
		resolver: u(petSchema),
		defaultValues: (() => {
			const stored = draftKey ? readFormDraft(draftKey) : null;
			return stored ? {
				...baseValues(),
				...stored
			} : baseValues();
		})()
	});
	const dirtyRef = (0, import_react.useRef)(false);
	const initialSignature = JSON.stringify(initialValues ?? null);
	(0, import_react.useEffect)(() => {
		if (dirtyRef.current) return;
		if (draftKey && readFormDraft(draftKey)) {
			setDraftRestored(true);
			return;
		}
		reset(baseValues());
	}, [
		initialSignature,
		reset,
		draftKey
	]);
	const photoUrl = watch("photo_url");
	const species = watch("species");
	const name = watch("name");
	const [draftState, setDraftState] = (0, import_react.useState)(draftKey && readFormDraft(draftKey) ? "saved" : "idle");
	const [draftSavedAt, setDraftSavedAt] = (0, import_react.useState)(draftKey ? getFormDraftSavedAt(draftKey) : null);
	(0, import_react.useEffect)(() => {
		let timer;
		const sub = watch((values) => {
			dirtyRef.current = true;
			onDirtyChange?.(true);
			if (!draftKey) return;
			setDraftState("saving");
			clearTimeout(timer);
			timer = setTimeout(() => {
				writeFormDraft(draftKey, values);
				setDraftSavedAt(Date.now());
				setDraftState("saved");
			}, 400);
		});
		return () => {
			clearTimeout(timer);
			sub.unsubscribe();
		};
	}, [
		watch,
		draftKey,
		onDirtyChange
	]);
	const handleFile = async (e) => {
		const file = e.target.files?.[0];
		if (!file || !user) return;
		if (file.size > 5242880) {
			toast.error("La photo ne doit pas dépasser 5 Mo");
			return;
		}
		setUploading(true);
		const fail = (stage, error) => {
			trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, stage, error) });
			toast.error(t("upload.photo_failed"));
			setUploading(false);
		};
		let toUpload;
		try {
			toUpload = await compressGalleryFile(file);
		} catch (err) {
			fail("compress", err);
			return;
		}
		const ext = toUpload.name.split(".").pop() || "jpg";
		const path = `${user.id}/pets/${safeUUID()}.${ext}`;
		const { error } = await supabase.storage.from("property-photos").upload(path, toUpload, { upsert: true });
		if (error) {
			fail("upload", error);
			return;
		}
		const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
		setValue("photo_url", urlData.publicUrl, { shouldDirty: true });
		setUploading(false);
	};
	const submit = handleSubmit(async (values) => {
		setSubmitting(true);
		try {
			await onSubmit(values);
			if (draftKey) clearFormDraft(draftKey);
			dirtyRef.current = false;
			onDirtyChange?.(false);
			setDraftRestored(false);
			setDraftState("idle");
			setDraftSavedAt(null);
		} finally {
			setSubmitting(false);
		}
	});
	const handleCancel = () => {
		if (draftKey) clearFormDraft(draftKey);
		dirtyRef.current = false;
		onDirtyChange?.(false);
		setDraftRestored(false);
		setDraftState("idle");
		setDraftSavedAt(null);
		onCancel();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-4",
		children: [
			draftRestored && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2",
				role: "status",
				children: "Nous avons retrouvé votre saisie en cours et l'avons restaurée. Pensez à enregistrer."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftStatus, {
				state: draftState,
				savedAt: draftSavedAt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
					className: "h-16 w-16",
					children: [photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
						src: photoUrl,
						alt: name || "Animal",
						className: "object-cover"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: (name || "?").slice(0, 1).toUpperCase() })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fileRef,
							type: "file",
							accept: "image/*",
							className: "hidden",
							onChange: handleFile,
							"aria-label": "Photo de l'animal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => fileRef.current?.click(),
							disabled: uploading,
							children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2",
								children: photoUrl ? "Changer la photo" : "Ajouter une photo"
							})]
						}),
						!photoUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "text-xs",
							children: "Photo recommandée"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: "pet-name",
								children: ["Nom", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-destructive",
									children: "*"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pet-name",
								...register("name"),
								onPaste: makePlainTextPasteHandler((v) => setValue("name", v, { shouldDirty: true }), { maxLength: 30 }),
								maxLength: 30,
								"aria-invalid": !!errors.name
							}),
							errors.name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-destructive",
								children: errors.name.message
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: "pet-species",
								children: ["Espèce", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-destructive",
									children: "*"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: species,
								onValueChange: (v) => setValue("species", v, { shouldDirty: true }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "pet-species",
									"aria-label": "Espèce",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SPECIES_OPTIONS.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: o.value,
									children: o.label
								}, o.value)) })]
							}),
							errors.species && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-destructive",
								children: errors.species.message
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "pet-breed",
							children: "Race"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreedAutocompleteInput, {
							id: "pet-breed",
							species,
							value: watch("breed") ?? "",
							onChange: (v) => setValue("breed", v, { shouldDirty: true }),
							onPaste: makePlainTextPasteHandler((v) => setValue("breed", v, { shouldDirty: true }), { maxLength: 50 }),
							maxLength: 50,
							placeholder: "Optionnel"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "pet-age",
							children: "Âge (années)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "pet-age",
							type: "number",
							min: 0,
							max: 60,
							...register("age"),
							placeholder: "Optionnel"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "pet-character",
					children: "Tempérament"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "pet-character",
					...register("character"),
					onPaste: makePlainTextPasteHandler((v) => setValue("character", v, { shouldDirty: true }), { maxLength: 300 }),
					maxLength: 300,
					rows: 2,
					placeholder: "Doux, joueur, sociable…"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "pet-special",
					children: "Besoins spéciaux"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: "pet-special",
					...register("special_needs"),
					onPaste: makePlainTextPasteHandler((v) => setValue("special_needs", v, { shouldDirty: true }), { maxLength: 500 }),
					maxLength: 500,
					rows: 2,
					placeholder: "Traitement, allergies, régime…"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "ghost",
					onClick: handleCancel,
					disabled: submitting,
					children: "Annuler"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: submitting || uploading,
					children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }), submitLabel]
				})]
			})
		]
	});
};
//#endregion
export { PetForm as default };
