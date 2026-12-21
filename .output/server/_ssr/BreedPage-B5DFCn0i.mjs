import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { s as useParams$1, t as Link } from "./router-compat-DEGK96FF.mjs";
import { r as PageMeta } from "./PageMeta-DRTp4tER.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { m as useAuth } from "./AuthContext-DiC29hUm.mjs";
import { t as useShellMode } from "./useShellMode-DnfrtgeK.mjs";
import { s as petSpeciesLabelLower } from "./petLabels-DCdS3d38.mjs";
import { r as slugify } from "./normalize-CXBXcD-i.mjs";
import { i as liveMergedBreedTarget } from "./breedFicheMatch-DQdlS5n6.mjs";
import { t as PublicLoadError } from "./ErrorPage-D1Mhq6bh.mjs";
import { a as speciesArticlesFor, i as siblingBreeds, n as breedFicheHref, t as articleForBreed } from "./breedLinks-CIqQX_UG.mjs";
import { t as LegacyProjetRedirect } from "./LegacyProjetRedirect-C9dC0kyx.mjs";
import NotFound from "./NotFound-aIkpHi4m.mjs";
import { n as parseFaqFromMarkdown, t as buildFaqSchema } from "./parseFaq-DoOQM_n8.mjs";
import { n as withOrganizationGraph } from "./organizationNode-CY1ndrBI.mjs";
import { r as buildBreedTitle, t as TITLE_SUFFIX } from "./seoTitle-BrQnaD8L.mjs";
import { t as buildOgImageUrl } from "./ogImage-CQ_9zFpp.mjs";
import { t as MarkdownBody } from "./MarkdownBody-CvXTEDh9.mjs";
import { n as breedGuideHref, t as breedGuideFor } from "./breedGuides-Bx3Js41d.mjs";
import { t as ShareLink } from "./ShareLink-CbEjFjUC.mjs";
import { t as useAlmaCulturalFact } from "./useAlmaCulturalFact-BC0ygLhc.mjs";
import { a as extractDifficultyLevel, c as visibleBreeds, i as TypographicFallback, n as LEVEL_BADGE_CLASS } from "./breedsListingModel-DSjBxcXQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/BreedPage-B5DFCn0i.js
var import_jsx_runtime = require_jsx_runtime();
/** « Berger créole » : majuscule initiale, le reste tel quel. */
var capitalizeBreed = (breed) => {
	const trimmed = breed.trim();
	return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};
/** H1 de la fiche, nom de la race en tête (c'est ce que les gens tapent). */
var buildBreedH1 = (breedCap) => `${breedCap} : guide de garde à domicile`;
/**
* Meta description, neutre en genre et en nombre, toujours sous 155
* caractères. Forme courte quand le nom de race est long.
*/
var buildBreedMetaDescription = (breedCap) => {
	const long = `${breedCap} : caractère, besoins, santé et conseils de garde à domicile, pour les propriétaires comme pour les gardiens.`;
	if (long.length <= 155) return long;
	const short = `${breedCap} : caractère, besoins, santé et conseils de garde à domicile.`;
	if (short.length <= 155) return short;
	return `${breedCap} : conseils de garde à domicile.`.slice(0, 155);
};
/**
* Retire un titre de niveau 1 en tête du markdown (3 fiches générées en
* portaient un, d'où deux H1 dans la page). Les H1 plus bas sont rétrogradés
* en H2 pour la même raison.
*/
var stripMarkdownH1 = (markdown) => markdown.replace(/^\s*#[ \t]+[^\n]*\n+/, "").replace(/^#[ \t]+/gm, "## ");
/** Date ISO fiable ou null, pour datePublished et dateModified. */
var toIsoDate = (value) => {
	if (!value) return null;
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
/**
* Lot RACE6 : coupe le corps de la fiche juste avant « Erreurs classiques à
* éviter », pour y glisser l'appel à publier après les conseils pratiques.
* Rend null quand le titre manque : l'appel reste alors seulement en bas.
*/
var splitBeforeMistakes = (markdown) => {
	const m = /\n##[ \t]+Erreurs classiques/i.exec(markdown) ?? /\n##[ \t]+Questions fréquentes/i.exec(markdown);
	if (!m || m.index < 200) return null;
	return [markdown.slice(0, m.index), markdown.slice(m.index + 1)];
};
/**
* Lot RACE2 : un bloc « :::faq … ::: » s'affiche en questions lisibles
* (titres de niveau 3), même format que les articles du journal ; le
* JSON-LD FAQPage se lit sur le texte brut par parseFaqFromMarkdown.
*/
var renderFaqBlocks = (markdown) => markdown.replace(/:::faq[^\n]*\n([\s\S]*?):::/g, (_all, body) => body.split("\n").map((line) => {
	const q = line.trim().match(/^\*\*(.+?)\*\*\s*$/);
	return q ? `### ${q[1].trim()}` : line;
}).join("\n"));
var BREED_SEO_OVERRIDES = {
	"dog|berger créole": {
		title: "Berger créole : caractère et espérance de vie",
		h1: "Berger créole : caractère, espérance de vie et garde",
		description: "Le berger créole, chien des Antilles hors LOF : caractère réservé et protecteur, santé, espérance de vie et conseils pour le faire garder chez vous."
	},
	"dog|whippet": {
		title: "Whippet : caractère, espérance de vie et garde",
		h1: "Whippet : caractère, espérance de vie et garde",
		description: "Whippet : lévrier anglais doux et calme à la maison, très rapide dehors. Taille, espérance de vie, sorties et conseils pour le faire garder chez vous."
	},
	"rodent|rat": {
		title: "Rat domestique : caractère, soins et garde",
		h1: "Rat domestique : caractère, soins et garde",
		description: "Rat domestique : animal sociable qui vit en groupe, deux ans et demi en moyenne. Caractère, soins quotidiens et conseils pour le faire garder."
	},
	"dog|bouvier bernois": {
		title: "Bouvier bernois : caractère, santé et garde",
		h1: "Bouvier bernois : caractère, santé et garde",
		description: "Bouvier bernois : chien suisse calme et affectueux, sensible à la chaleur. Caractère, santé, espérance de vie et conseils de garde à domicile."
	},
	"nac|lapin": {
		title: "Lapin de compagnie : caractère, soins et garde",
		h1: "Lapin de compagnie : caractère, soins et garde",
		description: "Lapin de compagnie : herbivore sociable qui vit au moins à deux, 8 à 12 ans en moyenne. Caractère, alimentation, soins et conseils pour le faire garder."
	},
	"dog|spitz japonais": {
		title: "Spitz japonais : caractère, taille et garde",
		h1: "Spitz japonais : caractère, taille et garde",
		description: "Spitz japonais : petit chien blanc du Japon, 30 à 38 cm, intelligent et joyeux. Caractère, entretien, espérance de vie et conseils de garde."
	},
	"dog|chihuahua": {
		title: "Chihuahua : caractère, santé et garde",
		h1: "Chihuahua : caractère, santé et garde",
		description: "Chihuahua : le plus petit chien du standard FCI, de 1 à 3 kg. Caractère vif, santé, espérance de vie et conseils pour le faire garder chez vous."
	},
	"dog|golden retriever": {
		title: "Golden retriever : caractère et espérance de vie",
		h1: "Golden retriever : caractère, espérance de vie et garde",
		description: "Golden retriever : chien doux et sociable qui vit 13,2 ans en médiane. Taille, caractère, santé, eau et chaleur, conseils pour le faire garder chez vous."
	},
	"dog|labrador retriever": {
		title: "Labrador : caractère, espérance de vie et garde",
		h1: "Labrador : caractère, espérance de vie et garde",
		description: "Labrador retriever : bon caractère, très gourmand, 13,1 ans de vie en médiane. Taille, santé, ration et conseils pour le faire garder chez vous."
	},
	"dog|cavalier king charles": {
		title: "Cavalier king charles : caractère et santé",
		h1: "Cavalier king charles : caractère, santé et garde",
		description: "Cavalier king charles : petit épagneul affectueux, 11,8 ans de vie en médiane. Poids, cœur, syringomyélie et conseils pour le faire garder chez vous."
	},
	"dog|border collie": {
		title: "Border collie : caractère, taille et garde",
		h1: "Border collie : caractère, espérance de vie et garde",
		description: "Border collie : chien de berger vif et attentif, 13,1 ans de vie en médiane. Taille, activité, poursuite et conseils pour le faire garder chez vous."
	},
	"dog|berger belge malinois": {
		title: "Malinois : caractère, taille et garde",
		h1: "Berger belge malinois : caractère, taille et garde",
		description: "Malinois, berger belge à poil court : chien de travail vif, 62 cm pour un mâle, 12 ans de vie en médiane. Caractère et conseils pour le faire garder."
	},
	"cat|bengal": {
		title: "Chat bengal : caractère, santé et garde",
		h1: "Bengal : caractère, espérance de vie et garde",
		description: "Chat bengal : actif, curieux et joueur. Origine, caractère, espérance de vie, jeux et conseils pour le faire garder chez vous pendant vos absences."
	},
	"cat|maine coon": {
		title: "Maine coon : caractère, santé et garde",
		h1: "Maine coon : caractère, santé et garde",
		description: "Maine coon : grand chat calme et sociable à poil mi-long. Caractère, pelage, cœur, espérance de vie et conseils pour le faire garder chez vous."
	},
	"cat|siamois": {
		title: "Siamois : caractère, miaulements et garde",
		h1: "Siamois : caractère, miaulements et garde",
		description: "Chat siamois : bavard, sociable, 11,7 ans d'espérance de vie à la naissance. Caractère, miaulements et conseils pour le faire garder chez vous."
	},
	"dog|berger allemand": {
		title: "Berger allemand : caractère et espérance de vie",
		h1: "Berger allemand : caractère, espérance de vie et garde",
		description: "Berger allemand : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|berger australien": {
		title: "Berger australien : caractère et garde",
		h1: "Berger australien : caractère, espérance de vie et garde",
		description: "Berger australien : 13,7 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|beagle": {
		title: "Beagle : caractère, espérance de vie et garde",
		h1: "Beagle : caractère, espérance de vie et garde",
		description: "Beagle : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|bouledogue français": {
		title: "Bouledogue français : caractère et garde",
		h1: "Bouledogue français : caractère, espérance de vie et garde",
		description: "Bouledogue français : 9,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|bouledogue anglais": {
		title: "Bouledogue anglais : caractère et garde",
		h1: "Bouledogue anglais : caractère, espérance de vie et garde",
		description: "Bouledogue anglais : 9,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|boxer": {
		title: "Boxer : caractère, espérance de vie et garde",
		h1: "Boxer : caractère, espérance de vie et garde",
		description: "Boxer : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|caniche": {
		title: "Caniche : caractère, espérance de vie et garde",
		h1: "Caniche : caractère, espérance de vie et garde",
		description: "Caniche : 14,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|carlin": {
		title: "Carlin : caractère, espérance de vie et garde",
		h1: "Carlin : caractère, espérance de vie et garde",
		description: "Carlin : 11,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|husky sibérien": {
		title: "Husky sibérien : caractère et espérance de vie",
		h1: "Husky sibérien : caractère, espérance de vie et garde",
		description: "Husky sibérien : 11,9 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|rottweiler": {
		title: "Rottweiler : caractère et espérance de vie",
		h1: "Rottweiler : caractère, espérance de vie et garde",
		description: "Rottweiler : 10,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|akita inu": {
		title: "Akita inu : caractère, espérance de vie et garde",
		h1: "Akita inu : caractère, espérance de vie et garde",
		description: "Akita inu : 11,4 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|american staffordshire terrier": {
		title: "American Staffordshire terrier : caractère",
		h1: "American Staffordshire terrier : caractère, espérance de vie et garde",
		description: "American Staffordshire terrier : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|basset hound": {
		title: "Basset hound : caractère et espérance de vie",
		h1: "Basset hound : caractère, espérance de vie et garde",
		description: "Basset hound : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|beauceron": {
		title: "Beauceron : caractère, espérance de vie et garde",
		h1: "Beauceron : caractère, espérance de vie et garde",
		description: "Beauceron : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous."
	},
	"dog|berger belge tervueren": {
		title: "Berger belge tervueren : caractère et garde",
		h1: "Berger belge tervueren : caractère, espérance de vie et garde",
		description: "Berger belge tervueren : 13,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|berger de l'atlas": {
		title: "Berger de l'Atlas (aïdi) : caractère et garde",
		h1: "Berger de l'Atlas (aïdi) : caractère, espérance de vie et garde",
		description: "Berger de l'Atlas (aïdi) : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous."
	},
	"dog|berger hollandais": {
		title: "Berger hollandais : caractère et garde",
		h1: "Berger hollandais : caractère, espérance de vie et garde",
		description: "Berger hollandais : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous."
	},
	"dog|berger roumain": {
		title: "Berger roumain : caractère et espérance de vie",
		h1: "Berger roumain : caractère, espérance de vie et garde",
		description: "Berger roumain : caractère, taille selon le standard FCI, santé et conseils pour le faire garder chez vous."
	},
	"dog|bichon frisé": {
		title: "Bichon frisé : caractère et espérance de vie",
		h1: "Bichon frisé : caractère, espérance de vie et garde",
		description: "Bichon frisé : 12,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|bichon maltais": {
		title: "Bichon maltais : caractère et espérance de vie",
		h1: "Bichon maltais : caractère, espérance de vie et garde",
		description: "Bichon maltais : 13,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|cane corso": {
		title: "Cane corso : caractère et espérance de vie",
		h1: "Cane corso : caractère, espérance de vie et garde",
		description: "Cane corso : 8,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|cocker américain": {
		title: "Cocker américain : caractère et espérance de vie",
		h1: "Cocker américain : caractère, espérance de vie et garde",
		description: "Cocker américain : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|cocker anglais": {
		title: "Cocker anglais : caractère et espérance de vie",
		h1: "Cocker anglais : caractère, espérance de vie et garde",
		description: "Cocker anglais : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|dalmatien": {
		title: "Dalmatien : caractère, espérance de vie et garde",
		h1: "Dalmatien : caractère, espérance de vie et garde",
		description: "Dalmatien : 13,2 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|dogue allemand": {
		title: "Dogue allemand : caractère et espérance de vie",
		h1: "Dogue allemand : caractère, espérance de vie et garde",
		description: "Dogue allemand : 10,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|épagneul breton": {
		title: "Épagneul breton : caractère et espérance de vie",
		h1: "Épagneul breton : caractère, espérance de vie et garde",
		description: "Épagneul breton : 11,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|jack russell": {
		title: "Jack Russell terrier : caractère et garde",
		h1: "Jack Russell terrier : caractère, espérance de vie et garde",
		description: "Jack Russell terrier : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|malamute d'alaska": {
		title: "Malamute d'Alaska : caractère et garde",
		h1: "Malamute d'Alaska : caractère, espérance de vie et garde",
		description: "Malamute d'Alaska : 11,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|saint-bernard": {
		title: "Saint-bernard : caractère et espérance de vie",
		h1: "Saint-bernard : caractère, espérance de vie et garde",
		description: "Saint-bernard : 9,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|setter anglais": {
		title: "Setter anglais : caractère et espérance de vie",
		h1: "Setter anglais : caractère, espérance de vie et garde",
		description: "Setter anglais : 13,1 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|setter irlandais": {
		title: "Setter irlandais : caractère et espérance de vie",
		h1: "Setter irlandais : caractère, espérance de vie et garde",
		description: "Setter irlandais : 12,9 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|shiba inu": {
		title: "Shiba inu : caractère, espérance de vie et garde",
		h1: "Shiba inu : caractère, espérance de vie et garde",
		description: "Shiba inu : 14,6 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|shih tzu": {
		title: "Shih tzu : caractère, espérance de vie et garde",
		h1: "Shih tzu : caractère, espérance de vie et garde",
		description: "Shih tzu : 12,8 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|springer anglais": {
		title: "Springer anglais : caractère et espérance de vie",
		h1: "Springer anglais : caractère, espérance de vie et garde",
		description: "Springer anglais : 13,5 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|staffordshire bull terrier": {
		title: "Staffordshire bull terrier : caractère et garde",
		h1: "Staffordshire bull terrier : caractère, espérance de vie et garde",
		description: "Staffordshire bull terrier : 12,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|teckel": {
		title: "Teckel : caractère, espérance de vie et garde",
		h1: "Teckel : caractère, espérance de vie et garde",
		description: "Teckel : 13,2 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|teckel nain": {
		title: "Teckel nain : caractère et espérance de vie",
		h1: "Teckel nain : caractère, espérance de vie et garde",
		description: "Teckel nain : 14,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|terre-neuve": {
		title: "Terre-neuve : caractère et espérance de vie",
		h1: "Terre-neuve : caractère, espérance de vie et garde",
		description: "Terre-neuve : 11,0 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"dog|yorkshire terrier": {
		title: "Yorkshire terrier : caractère et garde",
		h1: "Yorkshire terrier : caractère, espérance de vie et garde",
		description: "Yorkshire terrier : 13,3 ans de vie en médiane. Taille selon le standard FCI, caractère, santé et conseils pour le faire garder chez vous."
	},
	"cat|abyssin": {
		title: "Abyssin : caractère, espérance de vie et garde",
		h1: "Abyssin : caractère, espérance de vie et garde",
		description: "Abyssin : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|bleu de russe": {
		title: "Bleu russe : caractère et espérance de vie",
		h1: "Bleu russe : caractère, espérance de vie et garde",
		description: "Bleu russe : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|bombay": {
		title: "Bombay : caractère, espérance de vie et garde",
		h1: "Bombay : caractère, espérance de vie et garde",
		description: "Bombay : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|british shorthair": {
		title: "British shorthair : caractère et garde",
		h1: "British shorthair : caractère, espérance de vie et garde",
		description: "British shorthair : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|burmese": {
		title: "Burmese : caractère, espérance de vie et garde",
		h1: "Burmese : caractère, espérance de vie et garde",
		description: "Burmese : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|chartreux": {
		title: "Chartreux : caractère, espérance de vie et garde",
		h1: "Chartreux : caractère, espérance de vie et garde",
		description: "Chartreux : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|chat des forêts norvégiennes": {
		title: "Chat des forêts norvégiennes : fiche et garde",
		h1: "Chat des forêts norvégiennes : caractère, espérance de vie et garde",
		description: "Chat des forêts norvégiennes : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous."
	},
	"cat|cornish rex": {
		title: "Cornish rex : caractère et espérance de vie",
		h1: "Cornish rex : caractère, espérance de vie et garde",
		description: "Cornish rex : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|devon rex": {
		title: "Devon rex : caractère, espérance de vie et garde",
		h1: "Devon rex : caractère, espérance de vie et garde",
		description: "Devon rex : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|écaille de tortue": {
		title: "Chat écaille de tortue : caractère et garde",
		h1: "Chat écaille de tortue : caractère, espérance de vie et garde",
		description: "Chat écaille de tortue : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|européen": {
		title: "Chat européen : caractère et espérance de vie",
		h1: "Chat européen : caractère, espérance de vie et garde",
		description: "Chat européen : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|oriental": {
		title: "Oriental : caractère, espérance de vie et garde",
		h1: "Oriental : caractère, espérance de vie et garde",
		description: "Oriental : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|persan": {
		title: "Persan : caractère, espérance de vie et garde",
		h1: "Persan : caractère, espérance de vie et garde",
		description: "Persan : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|ragdoll": {
		title: "Ragdoll : caractère, espérance de vie et garde",
		h1: "Ragdoll : caractère, espérance de vie et garde",
		description: "Ragdoll : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|sacré de birmanie": {
		title: "Sacré de Birmanie : caractère et garde",
		h1: "Sacré de Birmanie : caractère, espérance de vie et garde",
		description: "Sacré de Birmanie : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|savannah": {
		title: "Savannah : caractère, espérance de vie et garde",
		h1: "Savannah : caractère, espérance de vie et garde",
		description: "Savannah : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|scottish fold": {
		title: "Scottish Fold : caractère et espérance de vie",
		h1: "Scottish Fold : caractère, espérance de vie et garde",
		description: "Scottish Fold : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|sphynx": {
		title: "Sphynx : caractère, espérance de vie et garde",
		h1: "Sphynx : caractère, espérance de vie et garde",
		description: "Sphynx : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"cat|turc de van": {
		title: "Turc de Van : caractère et espérance de vie",
		h1: "Turc de Van : caractère, espérance de vie et garde",
		description: "Turc de Van : gabarit et pelage selon le standard LOOF, caractère, santé et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"horse|mérens": {
		title: "Mérens : caractère et garde",
		h1: "Mérens : caractère, santé et garde",
		description: "Mérens : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"horse|âne du cotentin": {
		title: "Âne du Cotentin : caractère et garde",
		h1: "Âne du Cotentin : caractère, santé et garde",
		description: "Âne du Cotentin : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"horse|appaloosa": {
		title: "Appaloosa : caractère et garde",
		h1: "Appaloosa : caractère, santé et garde",
		description: "Appaloosa : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"farm_animal|poules marans": {
		title: "Poule Marans : caractère et garde",
		h1: "Poule Marans : caractère, santé et garde",
		description: "Poule Marans : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"farm_animal|poule pondeuse": {
		title: "Poule pondeuse : caractère et garde",
		h1: "Poule pondeuse : caractère, santé et garde",
		description: "Poule pondeuse : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	},
	"bird|gris du gabon": {
		title: "Gris du Gabon : caractère et garde",
		h1: "Gris du Gabon : caractère, santé et garde",
		description: "Gris du Gabon : repères, santé, caractère et conseils pour le faire garder chez vous. Guardiens est gratuit."
	}
};
var breedSeoOverride = (species, breed) => BREED_SEO_OVERRIDES[`${species}|${breed.trim().toLowerCase()}`] ?? null;
var SPECIES_PREFIXES = [
	"dog",
	"cat",
	"bird",
	"rodent",
	"farm_animal",
	"horse",
	"nac"
];
var BreedPage = () => {
	const { slug = "" } = useParams$1();
	const { user, activeRole } = useAuth();
	const shellMode = useShellMode();
	const prefix = SPECIES_PREFIXES.find((p) => slug.startsWith(`${p}-`));
	const { data: loaded, isPending, isError } = useQuery({
		queryKey: ["breed-page", slug],
		enabled: !!prefix,
		queryFn: async () => {
			const breedSlug = slug.slice(prefix.length + 1);
			const { data, error } = await supabase.from("breed_profiles").select("*").eq("species", prefix);
			if (error) throw error;
			const rows = data ?? [];
			const match = rows.find((b) => slugify(b.breed) === breedSlug);
			if (!match) return {
				breed: null,
				siblings: [],
				redirectTo: null
			};
			const target = liveMergedBreedTarget(match.species, match.breed, rows);
			if (target) return {
				breed: null,
				siblings: [],
				redirectTo: `/races/${match.species.toLowerCase()}-${slugify(target)}`
			};
			return {
				breed: match,
				siblings: siblingBreeds(visibleBreeds(rows), match.breed, 6),
				redirectTo: null
			};
		}
	});
	const breed = loaded?.breed ?? null;
	const siblings = loaded?.siblings ?? [];
	const redirectTo = loaded?.redirectTo ?? null;
	const notFound = !prefix || !!loaded && !loaded.breed && !loaded.redirectTo;
	const loadFailed = isError;
	const loading = !!prefix && isPending;
	useAlmaCulturalFact({
		surface: "race_page",
		enabled: !!breed,
		context: {
			animal_species: breed?.species,
			animal_breed: breed ? slugify(breed.breed) : void 0
		}
	});
	if (redirectTo) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegacyProjetRedirect, {
		target: redirectTo,
		title: "Fiche de race déplacée",
		description: "Cette fiche a été regroupée avec la fiche correspondante."
	});
	if (notFound) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	if (loadFailed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLoadError, {});
	if (loading || !breed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 max-w-3xl mx-auto px-4 py-8 md:py-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
			title: "Chargement de la fiche",
			description: "Chargement de la fiche de race Guardiens.",
			noindex: true,
			noCanonical: true,
			ready: false
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "animate-pulse space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 bg-muted rounded w-1/2" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-muted rounded w-3/4" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 bg-muted rounded w-2/3" })
			]
		})]
	});
	const speciesLabel = petSpeciesLabelLower(breed.species) ?? "animal";
	const breedCap = capitalizeBreed(breed.breed);
	const seo = breedSeoOverride(breed.species, breed.breed);
	const title = seo ? `${seo.title}${TITLE_SUFFIX}` : buildBreedTitle(breedCap);
	const description = seo?.description ?? buildBreedMetaDescription(breedCap);
	const h1 = seo?.h1 ?? buildBreedH1(breedCap);
	const canonical = `https://guardiens.fr/races/${slug}`;
	const generatedAt = toIsoDate(breed.generated_at);
	const isMember = shellMode === "app";
	const memberIsOwner = (user?.role === "both" ? activeRole : user?.role) === "owner";
	const ownerTarget = isMember && memberIsOwner ? "/sits/create" : "/inscription?role=owner";
	const sitterTarget = isMember ? "/search" : "/inscription?role=sitter";
	const ctaMeta = {
		location: "breed_page",
		breed: slug
	};
	const pairedArticle = articleForBreed(breed.species, breed.breed);
	const speciesArticles = speciesArticlesFor(breed.species, pairedArticle?.slug).slice(0, 3);
	const richBody = breed.rich_content && breed.rich_content.trim().length > 200 ? stripMarkdownH1(breed.rich_content) : null;
	const faqItems = richBody ? parseFaqFromMarkdown(richBody) : [];
	const faqSchema = buildFaqSchema(faqItems);
	const richParts = richBody ? splitBeforeMistakes(renderFaqBlocks(richBody)) : null;
	const richRendered = richBody ? renderFaqBlocks(richBody) : null;
	const proseClass = "prose prose-lg prose-neutral max-w-none prose-headings:font-heading prose-headings:text-foreground prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-2 prose-p:text-foreground/85 prose-p:leading-relaxed prose-li:text-foreground/85 prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline";
	const inlineCta = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"data-testid": "breed-inline-cta",
		className: "my-10 rounded-xl border border-primary/20 bg-primary/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-foreground font-medium mb-3 sm:mb-0",
			children: "Vous partez bientôt ? Les gardiens à proximité reçoivent votre annonce et vous proposent leur aide."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: ownerTarget,
			onClick: () => trackEvent("cta_proprio_clicked", { metadata: {
				...ctaMeta,
				place: "inline"
			} }),
			className: "inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full px-6 py-2.5 bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all",
			children: "Publier une annonce de garde"
		})]
	});
	const guide = breedGuideFor(breed.species, breed.breed);
	const guideBlock = guide ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"data-testid": "breed-guide-download",
		className: "mt-10 rounded-xl border border-border bg-card p-5 sm:flex sm:items-center sm:justify-between sm:gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 sm:mb-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-heading text-lg font-semibold text-foreground",
				children: [
					"Le guide ",
					guide.label,
					", à imprimer"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-foreground/80",
				children: "4 pages : conseils pour l'adopter, le nourrir et le soigner, une fiche propriétaire à remplir et une fiche gardien avec carnet de bord."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: breedGuideHref(guide),
			download: true,
			"data-download-file": guide.file,
			onClick: () => trackEvent("download_clicked", {
				source: "breed_page",
				metadata: {
					file: guide.file,
					breed: slug
				}
			}),
			className: "inline-flex shrink-0 items-center justify-center min-h-[44px] rounded-full px-6 py-2.5 border border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all",
			children: "Télécharger le guide (PDF)"
		})]
	}) : null;
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: title,
		description,
		url: canonical,
		inLanguage: "fr-FR",
		about: {
			"@type": "Thing",
			name: breedCap
		},
		author: { "@id": "https://guardiens.fr/#organization" },
		publisher: { "@id": "https://guardiens.fr/#organization" },
		mainEntityOfPage: canonical
	};
	if (breed.image_url) jsonLd.image = breed.image_url;
	if (guide) jsonLd.associatedMedia = {
		"@type": "DigitalDocument",
		name: `Guide ${guide.label}`,
		encodingFormat: "application/pdf",
		contentUrl: `https://guardiens.fr${breedGuideHref(guide)}`,
		isAccessibleForFree: true
	};
	if (generatedAt) {
		jsonLd.datePublished = generatedAt;
		jsonLd.dateModified = generatedAt;
	}
	const breadcrumb = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: "https://guardiens.fr/"
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Races",
				item: "https://guardiens.fr/races"
			},
			{
				"@type": "ListItem",
				position: 3,
				name: breedCap,
				item: canonical
			}
		]
	};
	const ogImage = breed.image_url || buildOgImageUrl({
		title: breedCap,
		subtitle: "Fiche de race, conseils gardien",
		kind: "race"
	});
	const sections = [
		{
			title: "Niveau de garde",
			body: breed.difficulty_level
		},
		{
			title: "Tempérament",
			body: breed.temperament
		},
		{
			title: "Besoins d'exercice",
			body: breed.exercise_needs
		},
		{
			title: "Toilettage",
			body: breed.grooming
		},
		{
			title: "Alimentation",
			body: breed.alimentation
		},
		{
			title: "Santé",
			body: breed.health_notes
		},
		{
			title: "Comportement avec les inconnus",
			body: breed.stranger_behavior
		},
		{
			title: "Compatibilité",
			body: breed.compatibility
		},
		{
			title: "Idéal pour",
			body: breed.ideal_for
		},
		{
			title: "Conseils gardien",
			body: breed.sitter_tips
		}
	].filter((s) => s.body && s.body.trim().length > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageMeta, {
		title,
		description,
		path: `/races/${slug}`,
		canonical,
		image: ogImage,
		type: "article",
		jsonLd: faqSchema ? [
			withOrganizationGraph(jsonLd),
			breadcrumb,
			faqSchema
		] : [withOrganizationGraph(jsonLd), breadcrumb]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 max-w-3xl mx-auto px-4 py-8 md:py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "text-sm text-muted-foreground mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "hover:underline",
						children: "Accueil"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-2",
						children: "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/races",
						className: "hover:underline",
						children: "Races"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-2",
						children: "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "capitalize",
						children: breed.breed
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "hidden md:block text-sm uppercase tracking-wide text-primary font-semibold mb-2",
						children: ["Guide de garde · ", speciesLabel]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-heading text-2xl md:text-4xl font-bold text-foreground mb-3",
						children: h1
					}),
					extractDifficultyLevel(breed.difficulty_level) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `inline-block px-3 py-1 rounded-full text-sm font-semibold ${LEVEL_BADGE_CLASS[extractDifficultyLevel(breed.difficulty_level)]}`,
						children: ["Niveau : ", extractDifficultyLevel(breed.difficulty_level)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareLink, {
							url: canonical,
							title,
							text: description,
							source: "breed_page"
						})
					})
				]
			}),
			breed.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
				className: "mb-10 rounded-xl overflow-hidden border border-border bg-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: breed.image_url,
					alt: breed.image_alt || `Photo d'un ${breedCap}`,
					className: "w-full h-auto max-h-[480px] object-cover",
					loading: "eager"
				}), breed.image_credit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
					className: "px-4 py-2 text-xs text-muted-foreground bg-muted",
					children: breed.image_credit
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mb-10 aspect-[21/9] overflow-hidden rounded-xl border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypographicFallback, {
					breed: breedCap,
					speciesLabel
				})
			}),
			richBody ? richParts ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
					className: proseClass,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { children: richParts[0] })
				}),
				inlineCta,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
					className: proseClass,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { children: richParts[1] })
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: proseClass,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownBody, { children: richRendered ?? "" })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
				className: "prose prose-neutral max-w-none",
				children: sections.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mb-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-xl font-semibold text-foreground mb-2",
						children: s.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-foreground/90 whitespace-pre-line",
						children: s.body
					})]
				}, s.title))
			}),
			guideBlock,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "breed-related",
				className: "mt-12 pt-8 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-4",
						children: "Pour aller plus loin"
					}),
					(pairedArticle || speciesArticles.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-2 mb-6",
						children: [pairedArticle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/actualites/${pairedArticle.slug}`,
							className: "text-primary font-medium hover:underline",
							children: pairedArticle.title
						}) }), speciesArticles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: `/actualites/${a.slug}`,
							className: "text-primary hover:underline",
							children: a.title
						}) }, a.slug))]
					}),
					siblings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-heading text-lg font-semibold text-foreground mb-3",
						children: "Autres fiches de race"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: siblings.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: breedFicheHref(b),
							className: "inline-flex items-center min-h-[44px] rounded-full border border-border bg-card px-4 text-sm text-foreground hover:border-primary/60 hover:text-primary transition-colors",
							children: b.breed.charAt(0).toUpperCase() + b.breed.slice(1)
						}, b.breed))
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12 pt-8 border-t border-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-heading text-2xl font-semibold text-foreground mb-3",
						children: "Faire garder votre animal près de chez vous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground mb-6",
						children: "Publiez une annonce de garde : les gardiens à proximité la reçoivent et vous proposent leur aide. Vous échangez avec eux, puis vous choisissez. Guardiens est gratuit."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 mb-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: ownerTarget,
							onClick: () => trackEvent("cta_proprio_clicked", { metadata: ctaMeta }),
							className: "inline-flex items-center justify-center min-h-[44px] rounded-full px-8 py-3 bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all",
							children: "Publier une annonce de garde"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: sitterTarget,
							onClick: () => trackEvent("cta_sitter_clicked", { metadata: ctaMeta }),
							className: "inline-flex items-center min-h-[44px] text-sm font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground/60 transition-colors",
							children: "Je veux garder des animaux"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/house-sitting",
								className: "text-primary hover:underline font-medium",
								children: "La garde ville par ville"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mx-2",
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/annonces",
								className: "text-primary hover:underline font-medium",
								children: "Toutes les annonces"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mx-2",
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/races",
								className: "text-primary hover:underline font-medium",
								children: "Toutes les fiches de race"
							})
						]
					})
				]
			})
		]
	})] });
};
//#endregion
export { BreedPage as default };
