import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { t as Link } from "./router-compat-DEGK96FF.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { t as ExternalLink } from "../_libs/lucide-react61.mjs";
import { n as ImageDown, t as ListChecks } from "../_libs/lucide-react86.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { t as RefreshCw } from "../_libs/lucide-react126.mjs";
import { t as WandSparkles } from "../_libs/lucide-react163.mjs";
import { t as Zap } from "../_libs/lucide-react168.mjs";
import { r as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-uiWJze1z.mjs";
import { g as adminLabel, p as SPECIES_LABELS } from "./labels-C8lv1-8x.mjs";
import { t as Input } from "./input-DvjBe-xH.mjs";
import { t as AdminPageHeader } from "./AdminPageHeader-DzqRUvGy.mjs";
import { c as SelectValue, i as SelectItem, n as SelectContent, s as SelectTrigger, t as Select } from "./select-Cd8WiE0p.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-BQ_bUnUG.mjs";
import { t as Label } from "./label-BPuF5-mq.mjs";
import { t as PET_SPECIES_LABELS } from "./petLabels-DCdS3d38.mjs";
import { a as normalizeBreedName, n as breedFicheKey, o as resolveBreedFiche, r as hasCroiseWord, t as CROISE_PREFIX } from "./breedFicheMatch-DQdlS5n6.mjs";
import { t as buildBreedEditorialHref } from "./breedEditorialHref-eBQmMcwZ.mjs";
import { n as TOP_DOG_BREEDS, t as TOP_CAT_BREEDS } from "./topBreeds-PY18gXwl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminBreeds-D2SgQdcx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Course entre une promesse et un délai maximal.
*
* Sert aux appels longs (génération IA côté edge function) dont la
* promesse peut ne JAMAIS se résoudre si la connexion se fige : sans
* garde, l'état « en cours » de l'UI ne retomberait jamais et l'écran
* serait bloqué jusqu'au rechargement. Avec cette garde, l'état retombe
* toujours, que l'appel réussisse, échoue ou se perde.
*
* Testé dans src/__tests__/with-timeout.test.ts.
*/
var TimeoutError = class extends Error {
	constructor(label, ms) {
		super(`${label} : délai dépassé (${Math.round(ms / 1e3)} s)`);
		this.name = "TimeoutError";
	}
};
/**
* Résout avec la valeur de `promise` si elle tient dans `ms`, rejette
* avec TimeoutError sinon. Une erreur de la promesse est propagée
* immédiatement, sans attendre le délai.
*/
var withTimeout = (promise, ms, label = "opération") => new Promise((resolve, reject) => {
	const timer = setTimeout(() => reject(new TimeoutError(label, ms)), ms);
	promise.then((value) => {
		clearTimeout(timer);
		resolve(value);
	}, (err) => {
		clearTimeout(timer);
		reject(err);
	});
});
/**
* Filtre anti non-race, source de vérité unique.
*
* Ce module vit dans `_shared` pour être appelé aussi bien par l'écran admin
* (`src/lib/adminBreedGeneration.ts`, simple ré-exportation) que par la
* fonction edge `generate-breed-profile`. Le garde-fou est ainsi appliqué à
* la génération elle même, pas seulement à la liste de suggestions.
*
* Invariant central : la notion de « croisement » est définie une seule fois,
* par la constante `CROISE_PREFIX` exportée par `breedFicheMatch.ts`, celle
* là même qu'utilise le résolveur. Aucune regex recopiée ici.
*/
/** Saisies réelles qui ne désignent aucune race (clés normalisées). */
var NON_BREED_TERMS = /* @__PURE__ */ new Set([
	"inconnu",
	"inconnue",
	"sans race",
	"aucune",
	"autre",
	"croise",
	"croisee",
	"batard",
	"mixte",
	"croise dog",
	"x berger",
	"croiser",
	"au un",
	"royal bourbon",
	"tropicaux"
]);
/**
* Mots d'espèce génériques : employés seuls, ils ne désignent pas une race.
* Clés au format `breedFicheKey` (singulier neutralisé), donc « poules » et
* « chevres » y retombent naturellement.
*/
var GENERIC_SPECIES_KEYS = /* @__PURE__ */ new Set([
	"chien",
	"chienne",
	"chat",
	"chatte",
	"cheval",
	"jument",
	"poney",
	"lapin",
	"poule",
	"chevre",
	"ane",
	"anesse"
]);
/**
* Robes et motifs employés seuls. La règle produit n'est pas « race au sens
* taxinomique », mais « la chaîne saisie permet-elle de donner un conseil utile
* au gardien ? ». "Écaille de tortue" et "poule pondeuse" restent des fiches
* légitimes, donc elles ne figurent pas ici. Seuls les termes qui ne mènent à
* aucun conseil exploitable sont rejetés.
*/
var COAT_PATTERN_KEYS = /* @__PURE__ */ new Set([
	"tricolore",
	"bicolore",
	"bringe",
	"tigre",
	"black-smoke",
	"smoke",
	"tabby",
	"roux",
	"noir",
	"blanc",
	"gris",
	"poil-court",
	"poil-long",
	"poils-court",
	"poils-long"
]);
/**
* La saisie ressemble-t-elle à un nom de race ?
*
* Rejette les chiffres (« 16 kgs »), la ponctuation d'énumération ou
* d'exclamation (« Le plus beau! »), les superlatifs, les saisies trop
* courtes, les termes génériques, les croisements (même définition que le
* résolveur) et les robes. Un faux positif restant n'est pas grave : l'admin
* décide au clic.
*/
var isPlausibleBreedInput = (raw) => {
	const trimmed = (raw ?? "").trim();
	if (trimmed.length < 3) return false;
	if (/[0-9!?,;/]/.test(trimmed)) return false;
	const normalized = normalizeBreedName(trimmed);
	if (normalized.length < 3) return false;
	if (/^(le|la|les) plus /.test(normalized)) return false;
	if (/\b et \b/.test(normalized)) return false;
	if (NON_BREED_TERMS.has(normalized)) return false;
	const key = breedFicheKey(trimmed);
	if (CROISE_PREFIX.test(key) || hasCroiseWord(key)) return false;
	if (GENERIC_SPECIES_KEYS.has(key)) return false;
	if (COAT_PATTERN_KEYS.has(key)) return false;
	return true;
};
/** Message de refus, identique à l'écran et côté serveur. */
var invalidBreedMessage = (raw) => `Nom de race non valide : ${raw.trim()}. Les croisements, les robes et les termes génériques ne donnent pas lieu à une fiche.`;
/**
* Logique pure de la génération de fiches de race à la demande (admin).
*
* Trois responsabilités :
* 1. Valider la saisie du formulaire (espèce + race non vides).
* 2. Détecter un doublon AVANT génération, avec la normalisation partagée
*    de breedFicheMatch (exact, alias, préfixe, fiches fusionnées). Jamais
*    de seconde logique de normalisation : on réutilise resolveBreedFiche.
* 3. Construire la liste des races réellement déclarées par des
*    propriétaires qui n'ont AUCUNE fiche, avec volume d'animaux et
*    d'annonces en ligne, en excluant les saisies parasites.
*
* Tout est testé dans src/__tests__/admin-breed-generation.test.ts.
*/
/** La race saisie est trimmée, l'espèce doit être non vide. */
var validateGenerationInput = (species, breed) => {
	const trimmedBreed = (breed ?? "").trim();
	const trimmedSpecies = (species ?? "").trim();
	const fail = (reason) => ({
		ok: false,
		reason,
		species: trimmedSpecies,
		breed: trimmedBreed
	});
	if (!trimmedSpecies) return fail("Choisissez une espèce.");
	if (!trimmedBreed) return fail("Saisissez un nom de race.");
	if (normalizeBreedName(trimmedBreed).length < 2) return fail("Le nom de race est trop court.");
	return {
		ok: true,
		reason: null,
		species: trimmedSpecies,
		breed: trimmedBreed
	};
};
/**
* Fiche existante couvrant déjà ce couple espèce + race après
* normalisation (exact, alias, préfixe, fusion), ou null.
* Ex. (« bird », « Gris du Gabon ») détecte la fiche « perroquet gris du
* gabon » : pas de doublon silencieux.
*/
var findDuplicateFiche = (species, breed, fiches) => resolveBreedFiche(species, breed, fiches);
/**
* Agrège les animaux dont la race déclarée ne résout sur AUCUNE fiche
* (resolveBreedFiche → null). Regroupe par espèce + clé normalisée
* (« Beldi » et « BELDI » forment une seule ligne). `livePropertyIds`
* contient les property_id des annonces en ligne : une ligne ne compte
* chaque logement en ligne qu'une fois, même avec plusieurs animaux de la
* même race. Tri : annonces en ligne décroissant, puis animaux, puis nom.
*/
var computeMissingBreeds = (pets, fiches, livePropertyIds) => {
	const groups = /* @__PURE__ */ new Map();
	for (const pet of pets) {
		const raw = (pet.breed ?? "").trim();
		if (!isPlausibleBreedInput(raw)) continue;
		if (resolveBreedFiche(pet.species, raw, fiches)) continue;
		const key = breedFicheKey(raw);
		if (key.length < 2) continue;
		const groupId = `${pet.species}:${key}`;
		const acc = groups.get(groupId) ?? {
			species: pet.species,
			key,
			animals: 0,
			spellings: /* @__PURE__ */ new Map(),
			liveProperties: /* @__PURE__ */ new Set()
		};
		acc.animals += 1;
		acc.spellings.set(raw, (acc.spellings.get(raw) ?? 0) + 1);
		if (pet.property_id && livePropertyIds.has(pet.property_id)) acc.liveProperties.add(pet.property_id);
		groups.set(groupId, acc);
	}
	return [...groups.values()].map((acc) => {
		let displayBreed = "";
		let best = -1;
		for (const [spelling, count] of acc.spellings) if (count > best) {
			best = count;
			displayBreed = spelling;
		}
		return {
			species: acc.species,
			key: acc.key,
			displayBreed,
			animals: acc.animals,
			liveSits: acc.liveProperties.size
		};
	}).sort((a, b) => b.liveSits - a.liveSits || b.animals - a.animals || a.displayBreed.localeCompare(b.displayBreed, "fr"));
};
/** Toutes les valeurs de l'enum pet_species, pas seulement chien/chat. */
var SPECIES_OPTIONS = Object.entries(PET_SPECIES_LABELS);
/**
* Garde anti-blocage : l'appel de génération est long (deux passes IA,
* recherche et rapatriement d'image) et sa promesse peut ne jamais se
* résoudre si la connexion se fige. Sans délai maximal, l'état « en cours »
* restait allumé pour toujours et la page était bloquée jusqu'au
* rechargement (constaté en production le 19/08/2026). Avec withTimeout,
* l'état retombe toujours ; la génération continue côté serveur.
*/
var GENERATION_TIMEOUT_MS = 15e4;
var REPATRIATE_TIMEOUT_MS = 6e4;
/**
* Refus explicite renvoye par la fonction edge (422 anti non-race, par
* exemple). Sans cette lecture, l'ecran n'affiche qu'un « Edge Function
* returned a non-2xx status code » qui n'apprend rien a l'admin.
*/
var readFunctionError = async (err) => {
	try {
		const body = await err?.context?.json?.();
		return typeof body?.error === "string" ? body.error : null;
	} catch {
		return null;
	}
};
var AdminBreeds = () => {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [running, setRunning] = (0, import_react.useState)(null);
	const [progress, setProgress] = (0, import_react.useState)(null);
	const [regenerating, setRegenerating] = (0, import_react.useState)(null);
	const [pendingRegenerate, setPendingRegenerate] = (0, import_react.useState)(null);
	const [formSpecies, setFormSpecies] = (0, import_react.useState)("dog");
	const [formBreed, setFormBreed] = (0, import_react.useState)("");
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const [lastResult, setLastResult] = (0, import_react.useState)(null);
	const formRef = (0, import_react.useRef)(null);
	const [repatriating, setRepatriating] = (0, import_react.useState)(null);
	const [petsRows, setPetsRows] = (0, import_react.useState)([]);
	const [livePropertyIds, setLivePropertyIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const logAdminAction = async (payload) => {
		const { data: userData } = await supabase.auth.getUser();
		const admin_id = userData?.user?.id;
		if (!admin_id) return;
		await supabase.from("admin_action_logs").insert({
			admin_id,
			...payload
		});
	};
	const handleRegenerate = async (species, breed) => {
		const key = `${species}-${breed}`;
		if (regenerating) return;
		setRegenerating(key);
		try {
			const { data, error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: {
				species,
				breed,
				force: true
			} }), GENERATION_TIMEOUT_MS, "régénération de la fiche");
			if (error) throw error;
			if (data?.image_status === "stored") toast.success(`Fiche régénérée, image rapatriée : ${breed}`);
			else toast.warning(`Fiche régénérée SANS image : ${breed}${data?.image_detail ? ` (${data.image_detail})` : ""}`);
			await refresh();
		} catch (err) {
			if (err instanceof TimeoutError) {
				toast.warning("La régénération dépasse le délai d'attente mais continue côté serveur. Rechargez la liste dans un instant.");
				await refresh();
			} else toast.error(`Erreur : ${err.message}`);
		} finally {
			setRegenerating(null);
		}
	};
	const handleRepatriate = async (species, breed) => {
		const key = `${species}-${breed}`;
		if (repatriating) return;
		setRepatriating(key);
		try {
			const { data, error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: {
				species,
				breed,
				image_only: true
			} }), REPATRIATE_TIMEOUT_MS, "rapatriement de l'image");
			if (error) throw error;
			if (data?.image_status === "stored") toast.success(`Image rapatriée dans notre stockage : ${breed}`);
			else toast.warning(`Toujours pas d'image pour ${breed} : ${data?.image_detail ?? "raison inconnue"}`);
			await logAdminAction({
				action: "content_ai_image_repatriate",
				target_type: "breed",
				target_id: null,
				metadata: {
					title: breed,
					species,
					image_status: data?.image_status ?? "none"
				}
			});
			await refresh();
		} catch (err) {
			if (err instanceof TimeoutError) toast.warning("Le rapatriement dépasse le délai d'attente mais continue côté serveur.");
			else toast.error(`Erreur : ${err.message}`);
		} finally {
			setRepatriating(null);
		}
	};
	const refresh = async () => {
		setLoading(true);
		const [{ data: breeds }, { data: pets }, { data: liveSits }] = await Promise.all([
			supabase.from("breed_profiles").select("species, breed, generated_at, image_url").order("species").order("breed"),
			supabase.from("pets").select("species, breed, property_id"),
			supabase.from("sits").select("property_id").eq("status", "published")
		]);
		setRows(breeds || []);
		setPetsRows(pets || []);
		setLivePropertyIds(new Set((liveSits || []).map((s) => s.property_id).filter(Boolean)));
		setLoading(false);
	};
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	const validation = validateGenerationInput(formSpecies, formBreed);
	const duplicate = validation.ok ? findDuplicateFiche(validation.species, validation.breed, rows) : null;
	/** Refus anti non-race, meme regle que la fonction edge (garde-fou serveur). */
	const breedRefusal = validation.ok && !duplicate && !isPlausibleBreedInput(validation.breed) ? invalidBreedMessage(validation.breed) : null;
	const handleGenerate = async () => {
		const v = validation;
		if (!v.ok) {
			toast.error(v.reason ?? "Saisie incomplète.");
			return;
		}
		if (breedRefusal) {
			toast.error(breedRefusal);
			return;
		}
		if (generating) return;
		setGenerating(true);
		setLastResult(null);
		const targetBreed = duplicate ? duplicate.breed : v.breed;
		const force = !!duplicate;
		try {
			const { data, error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: {
				species: v.species,
				breed: targetBreed,
				force
			} }), GENERATION_TIMEOUT_MS, "génération de la fiche");
			if (error) throw error;
			const hasImage = data?.image_status === "stored";
			const imageDetail = data?.image_detail ?? null;
			setLastResult({
				breed: targetBreed,
				hasImage,
				imageDetail
			});
			if (hasImage) toast.success(`${force ? "Fiche régénérée" : "Fiche générée"}, image rapatriée : ${targetBreed}`);
			else toast.warning(`Fiche ${force ? "régénérée" : "générée"} SANS image : ${targetBreed}${imageDetail ? ` (${imageDetail})` : ""}`);
			await logAdminAction({
				action: force ? "content_ai_regenerate" : "content_ai_generate",
				target_type: "breed",
				target_id: null,
				metadata: {
					title: targetBreed,
					species: v.species,
					image_status: data?.image_status ?? "none"
				}
			});
			setFormBreed("");
			await refresh();
		} catch (err) {
			if (err instanceof TimeoutError) {
				toast.warning("La génération dépasse le délai d'attente mais continue côté serveur. Rechargez la liste dans un instant.");
				await refresh();
			} else {
				const serverDetail = await readFunctionError(err);
				toast.error(serverDetail ?? `Erreur : ${err.message}`);
			}
		} finally {
			setGenerating(false);
		}
	};
	/**
	* Pré-remplissage depuis la liste de ciblage : ne touche JAMAIS à l'état
	* « en cours » (generating/repatriating). Seule une génération réellement
	* lancée allume cet état, et il retombe toujours (try/finally + délai
	* maximal withTimeout).
	*/
	const prefillForm = (species, breed) => {
		setFormSpecies(species);
		setFormBreed(breed);
		formRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const missingBreeds = (0, import_react.useMemo)(() => computeMissingBreeds(petsRows, rows, livePropertyIds), [
		petsRows,
		rows,
		livePropertyIds
	]);
	const runBatch = async (species) => {
		if (running) return;
		const list = species === "dog" ? TOP_DOG_BREEDS : TOP_CAT_BREEDS;
		const existing = new Set(rows.filter((r) => r.species === species).map((r) => r.breed.toLowerCase()));
		const todo = list.filter((b) => !existing.has(b.toLowerCase()));
		if (todo.length === 0) {
			toast.success(`Toutes les races ${species === "dog" ? "chien" : "chat"} sont déjà générées.`);
			return;
		}
		setRunning(species);
		setProgress({
			done: 0,
			total: todo.length,
			ok: 0,
			failed: 0
		});
		let ok = 0, failed = 0;
		for (let i = 0; i < todo.length; i++) {
			try {
				const { error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: {
					species,
					breed: todo[i]
				} }), GENERATION_TIMEOUT_MS, "génération par lot");
				if (error) failed++;
				else ok++;
			} catch {
				failed++;
			}
			setProgress({
				done: i + 1,
				total: todo.length,
				ok,
				failed
			});
			await new Promise((r) => setTimeout(r, 1500));
		}
		setRunning(null);
		toast.success(`Batch ${species} terminé : ${ok} créées, ${failed} échecs`);
		await refresh();
	};
	const byKind = (s) => rows.filter((r) => r.species === s);
	const withoutImage = rows.filter((r) => !r.image_url).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPageHeader, {
				title: "Fiches de race",
				description: `${rows.length} fiches générées${withoutImage > 0 ? ` · ${withoutImage} sans image` : ""}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				ref: formRef,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4" }), " Générer une fiche à la demande"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-[220px_1fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "breed-species",
									children: "Espèce"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: formSpecies,
									onValueChange: setFormSpecies,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "breed-species",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Espèce" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: SPECIES_OPTIONS.map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value,
										children: label
									}, value)) })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "breed-name",
									children: "Race"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "breed-name",
									value: formBreed,
									onChange: (e) => setFormBreed(e.target.value),
									placeholder: "Ex. Cane corso",
									onKeyDown: (e) => {
										if (e.key === "Enter") handleGenerate();
									}
								})]
							})]
						}),
						breedRefusal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm rounded-lg border border-destructive bg-destructive/10 text-destructive px-3 py-2",
							children: breedRefusal
						}),
						duplicate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm rounded-lg border border-warning bg-warning-soft text-warning-foreground px-3 py-2",
							children: [
								"Une fiche existe déjà pour ce couple espèce + race : « ",
								duplicate.breed,
								" » (après normalisation de votre saisie). Le bouton ci-dessous régénère cette fiche existante : aucun doublon ne sera créé."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: handleGenerate,
								disabled: generating || !!breedRefusal,
								children: [generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "w-4 h-4 mr-2" }), duplicate ? "Régénérer la fiche existante" : "Générer la fiche"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "L'image est rapatriée dans notre stockage pendant la génération."
							})]
						}),
						lastResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `text-sm rounded-lg border px-3 py-2 ${lastResult.hasImage ? "border-success bg-success-soft text-success" : "border-warning bg-warning-soft text-warning-foreground"}`,
							children: lastResult.hasImage ? `« ${lastResult.breed} » : fiche en ligne, image rapatriée dans notre stockage.` : `« ${lastResult.breed} » : fiche en ligne SANS image (${lastResult.imageDetail ?? "raison inconnue"}). La carte de repli aquarelle s'affiche en attendant ; relancez le rapatriement depuis la liste des fiches ci-dessous.`
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "w-4 h-4" }),
					" Races déclarées sans fiche (",
					missingBreeds.length,
					")"
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: missingBreeds.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Toutes les races déclarées par les propriétaires ont une fiche."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-border text-sm",
				children: missingBreeds.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium truncate",
							children: m.displayBreed
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								PET_SPECIES_LABELS[m.species] ?? adminLabel(m.species),
								" · ",
								m.animals,
								" ",
								m.animals > 1 ? "animaux" : "animal",
								" · ",
								m.liveSits,
								" ",
								m.liveSits > 1 ? "annonces en ligne" : "annonce en ligne"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "shrink-0",
						onClick: () => prefillForm(m.species, m.displayBreed),
						children: "Générer"
					})]
				}, `${m.species}-${m.key}`))
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-dashed",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }), " Génération par lot"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => runBatch("dog"),
								disabled: !!running,
								children: [running === "dog" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 mr-2" }), "Top 40 races de chien"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => runBatch("cat"),
								disabled: !!running,
								variant: "secondary",
								children: [running === "cat" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4 mr-2" }), "Top 20 races de chat"]
							})]
						}),
						progress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								progress.done,
								"/",
								progress.total,
								", réussites : ",
								progress.ok,
								" · échecs : ",
								progress.failed
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Les races déjà présentes sont ignorées. Throttling 1,5 s entre chaque appel."
						})
					]
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Chargement…"
			}) : SPECIES_OPTIONS.map(([sp]) => {
				const list = byKind(sp);
				if (list.length === 0) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base",
					children: [
						SPECIES_LABELS[sp] ?? PET_SPECIES_LABELS[sp] ?? adminLabel(sp),
						" (",
						list.length,
						")"
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-2 md:grid-cols-3 gap-2 text-sm",
					children: list.map((r) => {
						const key = `${r.species}-${r.breed}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: r.breed
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 shrink-0",
								children: [
									!r.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleRepatriate(r.species, r.breed),
										disabled: !!repatriating,
										className: "text-warning hover:text-primary disabled:opacity-50 p-1",
										title: "Sans image : rapatrier depuis Wikimedia (sans toucher au texte)",
										children: repatriating === key ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageDown, { className: "w-3.5 h-3.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setPendingRegenerate(r),
										disabled: !!regenerating,
										className: "text-muted-foreground hover:text-primary disabled:opacity-50 p-1",
										title: "Régénérer la fiche IA",
										children: regenerating === key ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: buildBreedEditorialHref(r.species, r.breed),
										className: "text-primary inline-flex items-center gap-1 text-xs",
										children: ["Voir ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
									})
								]
							})]
						}, key);
					})
				}) })] }, sp);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!pendingRegenerate,
				onOpenChange: (o) => !o && setPendingRegenerate(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Régénérer cette fiche de race ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"La fiche existante de ",
					pendingRegenerate?.breed,
					" sera écrasée par une nouvelle génération IA. Action non annulable."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: async () => {
						const r = pendingRegenerate;
						if (!r) return;
						setPendingRegenerate(null);
						await handleRegenerate(r.species, r.breed);
						await logAdminAction({
							action: "content_ai_regenerate",
							target_type: "breed",
							target_id: null,
							metadata: {
								title: r.breed,
								species: r.species
							}
						});
					},
					children: "Régénérer"
				})] })] })
			})
		]
	});
};
//#endregion
export { AdminBreeds as default };
