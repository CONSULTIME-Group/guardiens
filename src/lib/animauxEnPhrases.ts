/**
 * Lot PRF5 (31/12/2026, « go » de Jérémie à 6 h 56 sur les avant / après) : un animal dit en phrases à toucher.
 * Règles pures. Les valeurs en base ne changent pas : annonces, recherche et affinité les lisent déjà.
 */
import type { Pet } from "@/hooks/useOwnerProfile";
import type { Choice, WordView } from "@/lib/maPage";
import { UNSAID, helpsInPhrase } from "@/lib/maPage";
import { petNameLabel } from "@/lib/fiche/regles";

export type PetWord = "espece" | "race" | "age" | "balade" | "allure" | "seul";

/** Le lapin est rangé avec les petits animaux, là où les membres l'ont déjà mis. */
export const SPECIES: readonly Choice[] = [
  { id: "dog", label: "un chien" }, { id: "cat", label: "un chat" }, { id: "horse", label: "un cheval" }, { id: "bird", label: "un oiseau" }, { id: "rodent", label: "un rongeur" },
  { id: "nac", label: "un lapin, un furet ou un autre petit animal" }, { id: "fish", label: "un poisson" }, { id: "reptile", label: "un reptile" }, { id: "farm_animal", label: "un animal de la ferme" },
];
const WALKS: readonly Choice[] = [{ id: "30min", label: "une demi-heure par jour" }, { id: "1h", label: "une heure par jour" }, { id: "2h_plus", label: "deux heures par jour ou plus" }, { id: "none", label: "pas besoin de sortir" }];
const PACE_DOG: readonly Choice[] = [{ id: "calm", label: "des balades tranquilles" }, { id: "moderate", label: "de bonnes balades" }, { id: "sportive", label: "de grandes balades sportives" }];
const PACE: readonly Choice[] = [{ id: "calm", label: "calme" }, { id: "moderate", label: "équilibré" }, { id: "sportive", label: "très actif" }];
const ALONE: readonly Choice[] = [{ id: "2h", label: "jusqu'à deux heures" }, { id: "6h", label: "jusqu'à six heures" }, { id: "all_day", label: "toute la journée" }, { id: "never", label: "jamais" }];

export const petSaid = (pet: Pick<Pet, "name">) => petNameLabel(pet.name) || "Votre animal";
const hasBreed = (species: string) => ["dog", "cat", "horse"].includes(species);

const NUMBERS = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf", "vingt"];
/** « de quatre ans » ; zéro, écrit par douze membres, veut dire moins d'un an. */
export const petAgeInPhrase = (age: number | null | undefined): string =>
  typeof age !== "number" || age < 0 ? "" : age === 0 ? "de moins d'un an" : age === 1 ? "d'un an" : `de ${NUMBERS[age] ?? age} ans`;

const view = (o: Pick<WordView, "intro" | "choices"> & { selected: string | null; text?: string; keep?: boolean }): WordView => {
  const text = o.text ?? o.choices.find((c) => c.id === o.selected)?.label ?? "";
  return { text: text || UNSAID, said: !!text, selected: o.selected ? [o.selected] : [], choices: o.choices, intro: o.intro, multiple: false, keep: !!o.keep, toggle: (_, id) => [id] };
};

export function petWordView(k: PetWord, pet: Pet): WordView {
  const name = petSaid(pet);
  const dog = pet.species === "dog";
  switch (k) {
    case "espece": return view({ intro: `${name} est`, choices: SPECIES, selected: pet.species, keep: true, text: pet.species === "nac" ? "un petit animal" : undefined });
    case "race": return view({ intro: hasBreed(pet.species) ? "Sa race" : "Son espèce", choices: [], selected: null, text: helpsInPhrase(pet.breed) });
    case "age": return view({ intro: "Son âge", choices: [], selected: null, text: petAgeInPhrase(pet.age) });
    case "balade": return view({ intro: "Chaque jour, on sort", choices: WALKS, selected: pet.walk_duration });
    case "allure": return view({ intro: dog ? `${name} aime` : "Son rythme est", choices: dog ? PACE_DOG : PACE, selected: pet.activity_level });
    case "seul": return view({ intro: `${name} peut rester sans compagnie`, choices: ALONE, selected: pet.alone_duration, text: pet.alone_duration === "never" ? "toujours besoin de compagnie" : undefined });
  }
}

const FIELD = { espece: "species", balade: "walk_duration", allure: "activity_level", seul: "alone_duration" } as const;
export const petWordPatch = (k: Exclude<PetWord, "race" | "age">, ids: string[]): Partial<Pet> => ({ [FIELD[k]]: ids[0] ?? null });

type Parts = ReadonlyArray<string | { word: PetWord }>;
/** Ce qui est dit se lit dans la phrase ; ce qui manque se demande à la suite, sans la casser. */
export function petWho(pet: Pet): Parts {
  const breed = !!pet.breed.trim();
  const age = !!petAgeInPhrase(pet.age);
  return [
    `${petSaid(pet)} est `, { word: "espece" }, ...(breed ? [", ", { word: "race" } as const] : []), ...(age ? [", ", { word: "age" } as const] : []), ".",
    ...(breed ? [] : [` ${hasBreed(pet.species) ? "Sa race" : "Son espèce"} : `, { word: "race" } as const, "."]),
    ...(age ? [] : [" Son âge : ", { word: "age" } as const, "."]),
  ];
}
/** Les sorties ne se demandent que pour un chien. */
export function petDays(pet: Pet): Parts {
  const alone: Parts = pet.alone_duration === "never" ? [`${petSaid(pet)} a `, { word: "seul" }, "."] : [`${petSaid(pet)} peut rester sans compagnie `, { word: "seul" }, "."];
  if (pet.species !== "dog") return [...alone, " Son rythme est ", { word: "allure" }, "."];
  return pet.walk_duration === "none"
    ? ["Côté sorties : ", { word: "balade" }, ". ", ...alone]
    : ["On sort ", { word: "balade" }, ", avec ", { word: "allure" }, ". ", ...alone];
}
