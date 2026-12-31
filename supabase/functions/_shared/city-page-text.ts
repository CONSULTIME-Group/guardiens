/**
 * Lot GEN1 (29/12/2026) : le premier texte d'une page ville, écrit à partir de
 * données publiques et de phrases fixes. Aucune rédaction par une IA : rien ne
 * peut y être inventé. Mêmes phrases que les pages corrigées par le lot VIL6.
 */
export interface Commune {
  nom: string;
  code: string;
  population?: number;
  /** Centre géométrique : loin du bourg dans une commune étendue (Chamonix, Arles). */
  centre?: { coordinates: [number, number] };
  mairie?: { coordinates: [number, number] };
  departement?: { code: string; nom: string };
}
/** Parts en pourcentage, recensement de la population. */
export interface Housing { flats: number; houses: number; second: number }
export interface Near { name: string; km: number; slug?: string }

const key = (t: string) => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[^a-z0-9]/g, "");
export const citySlug = (t: string) => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** La commune exacte. Plusieurs homonymes : le département tranche, sinon rien n'est choisi au hasard. */
export function pickCommune(list: readonly Commune[], city: string, department?: string | null): { commune?: Commune; error?: string } {
  const same = list.filter((c) => key(c.nom) === key(city));
  const dept = department ? key(department) : "";
  const kept = dept ? same.filter((c) => c.departement && (key(c.departement.nom) === dept || key(c.departement.code) === dept)) : same;
  if (kept.length === 1) return { commune: kept[0] };
  if (kept.length > 1) return { error: `Plusieurs communes s'appellent ${city} : précisez le département.` };
  return { error: same.length ? `${city} se trouve dans un autre département : ${same.map((c) => c.departement?.nom).filter(Boolean).join(", ")}.` : `Commune introuvable : ${city}. Vérifiez l'orthographe.` };
}

const MUET = /^(hyeres|herouvillesaintclair|heninbeaumont|hendaye|houilles)$/;
export const inCity = (c: string) => /^Le /.test(c) ? `au ${c.slice(3)}` : /^Les /.test(c) ? `aux ${c.slice(4)}` : `à ${c}`;
export const ofTheCity = (c: string) => /^Le /.test(c) ? `du ${c.slice(3)}` : /^Les /.test(c) ? `des ${c.slice(4)}` : /^[aeiouyàâäéèêëîïôöûüœ]/i.test(c) || MUET.test(key(c)) ? `d'${c}` : `de ${c}`;

/** Lecture du jeu Insee DS_RP_LOGEMENT_PRINC : 1 maison, 2 appartement. Null si une valeur manque. */
export function readHousing(observations: readonly { dimensions: Record<string, string>; measures: { OBS_VALUE_NIVEAU?: { value?: number } } }[]): Housing | null {
  const at = (ocs: string, tdw: string) => observations.find((o) => o.dimensions.OCS === ocs && o.dimensions.TDW === tdw)?.measures.OBS_VALUE_NIVEAU?.value;
  const all = at("_T", "_T"), flats = at("_T", "2"), houses = at("_T", "1");
  if (!all || flats === undefined || houses === undefined) return null;
  return { flats: (100 * flats) / all, houses: (100 * houses) / all, second: (100 * (at("DW_SEC_DW_OCC", "_T") ?? 0)) / all };
}

/** De mairie à mairie (lot GEN2) : la distance que l'habitant reconnaît. */
function distanceKm(a: Commune, b: Commune): number {
  const from = a.mairie ?? a.centre, to = b.mairie ?? b.centre;
  if (!from || !to) return Infinity;
  const [x1, y1] = from.coordinates, [x2, y2] = to.coordinates, r = Math.PI / 180;
  const h = Math.sin(((y2 - y1) * r) / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin(((x2 - x1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Quatre communes au plus, à vingt kilomètres : trois qui ont leur page, puis les plus proches. */
export function nearCommunes(commune: Commune, list: readonly Commune[], pages: readonly { slug: string; city: string; department: string | null }[]): Near[] {
  const page = (c: Commune) => pages.find((p) => key(p.city) === key(c.nom) && key(p.department ?? "") === key(c.departement?.nom ?? ""))?.slug;
  const around = list.filter((c) => c.code !== commune.code).map((c) => ({ c, km: distanceKm(commune, c), slug: page(c) })).filter((x) => x.km <= 20).sort((a, b) => a.km - b.km);
  const linked = around.filter((x) => x.slug).slice(0, 3);
  const pick = (min: number) => around.filter((x) => !linked.includes(x) && (x.c.population ?? 0) >= min).slice(0, 4 - linked.length);
  const others = pick(3000);
  const rest = others.length + linked.length < 3 ? pick(1000) : others;
  return [...linked, ...rest].sort((a, b) => a.km - b.km).map((x) => ({ name: x.c.nom, km: Math.max(1, Math.round(x.km)), slug: x.slug }));
}

const HOT = new Set("06 13 83 84 30 34 11 66 2A 2B 31 82 81 33 47 26 07 40 64 32 09".split(" "));
const COLD = new Set("73 74 38 05 04 63 43 15 19 87 23 25 90 68 67 88 57 54 55 08 10 52 51 21 39 01 42 48 12 71 58".split(" "));

export function cityPageText({ commune, housing, near }: { commune: Commune; housing: Housing | null; near: readonly Near[] }) {
  const city = commune.nom, at = inCity(city), of = ofTheCity(city), dept = commune.departement?.code ?? "";
  const pc = (n: number) => `${Math.round(n)} %`;
  // Outre-mer, une maison se ferme avant un cyclone, elle ne se chauffe pas.
  const overseas = /^9[78]/.test(dept), heat = overseas ? "volets" : "chauffage";
  const parts: string[] = [];
  if (housing) {
    const src = `([Insee, recensement 2023](https://www.insee.fr/fr/statistiques/2011101?geo=COM-${commune.code}))`;
    const At = at[0].toUpperCase() + at.slice(1);
    const flat = `${At}, ${pc(housing.flats)} des logements sont des appartements et ${pc(housing.houses)} des maisons ${src}.`;
    const lead = housing.flats >= 70
      ? `${flat} En appartement, l'essentiel tient à l'accès : interphone, badge, étage, ascenseur, stationnement, règles de la copropriété. Ajoutez le trajet de promenade habituel de votre chien, avec l'endroit où il fait ses besoins.`
      : housing.houses >= 55
        ? `${At}, ${pc(housing.houses)} des logements sont des maisons et ${pc(housing.flats)} des appartements ${src}. Une maison ajoute des tâches à la garde : portail, alarme, ${heat}, arrosage, parfois une piscine. Décrivez-les dès l'annonce, avec le temps qu'elles demandent, et dites si votre animal sort seul au jardin.`
        : `${flat} Dites dès la première ligne de l'annonce lequel vous confiez : en appartement, le gardien a besoin de l'étage, du badge et du stationnement ; en maison, du portail, du jardin, de l'arrosage et ${overseas ? "des volets" : "du chauffage"}.`;
    const second = housing.second >= 10 ? `\n\n${pc(housing.second)} des logements sont des résidences secondaires ou occasionnelles, selon la même source. Une garde peut porter sur l'une d'elles : indiquez ce qu'il faut ouvrir, aérer${overseas ? "" : ", chauffer"} ou couper.` : "";
    parts.push(`## Appartement ou maison : ce qu'un gardien a besoin de savoir ${at}\n\n${lead}${second}`);
  }
  if (near.length >= 2) {
    const names = near.map((n) => `${n.slug ? `[${n.name}](/house-sitting/${n.slug})` : n.name} (${n.km} km)`);
    parts.push(`## D'où viennent les gardiens autour ${of}\n\nLes gardiens indiquent le rayon dans lequel ils se déplacent. Votre annonce ${at} peut donc intéresser une personne de la ville ou d'une commune proche : ${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}, à vol d'oiseau, de mairie à mairie. Si le gardien arrive en voiture, précisez où se garer ; s'il vient en transports, donnez l'arrêt le plus proche.`);
  }
  const season = dept === "973" ? "- **Saison des pluies** : pièces à aérer, linge et denrées à protéger, eau stagnante à vider autour de la maison."
    : /^97|^98/.test(dept) ? "- **Saison cyclonique** : ce qui se rentre, ce qui se ferme, et les consignes officielles à suivre en cas d'alerte."
    : HOT.has(dept) ? "- **Fortes chaleurs** : sorties tôt le matin et le soir, volets, eau, pièce la plus fraîche pour l'animal."
    : COLD.has(dept) ? "- **Hiver** : réglage du chauffage, arrivée d'eau, conduite à tenir en cas de gel." : null;
  parts.push([`## Ce qu'il faut convenir avant de partir ${of}\n`,
    "- **Présence** : combien d'heures votre animal peut rester seul, et si le gardien travaille ou s'absente dans la journée.",
    "- **Habitudes** : repas, sorties, traitement, endroit où il dort. Écrivez-les dans le guide de la maison, puis parlez-en avec le gardien.",
    "- **Expérience** : chien qui tire en laisse, chat âgé, animal craintif. Dites-le dans l'annonce, les gardiens qui postulent le font en connaissance de cause.",
    "- **Clés** : remise en main propre si possible, double confié à une personne relais.",
    season,
    "- **Frais** : nourriture, litière, vétérinaire. Qui avance, qui rembourse, sur quel justificatif.",
    "- **Personne relais** : un proche joignable, et les coordonnées de votre vétérinaire habituel."].filter(Boolean).join("\n"));
  parts.push("Pour la suite : [comprendre le house-sitting en détail](/actualites/c-est-quoi-le-house-sitting) et [ce que coûte une garde d'animaux, à la semaine et par région](/actualites/prix-garde-animaux-maison).");
  const examples = [...near].sort((a, b) => Number(!a.slug) - Number(!b.slug) || a.km - b.km).slice(0, 2).map((n) => n.name);
  return {
    h1_title: `Home sitting ${at} : un gardien chez vous pour votre maison et vos animaux`,
    meta_title: `Garde de maison et d'animaux ${at}`,
    meta_description: `Home sitting ${at} : un home sitter loge chez vous et veille sur votre maison, votre chien ou votre chat. Gardiens à proximité, inscription gratuite.`,
    intro_text: examples.length === 2
      ? `Votre annonce part aux gardiens qui interviennent ${at}, qu'ils habitent la ville ou une commune proche comme ${examples[0]} ou ${examples[1]}.`
      : `Votre annonce part aux gardiens qui interviennent ${at}.`,
    content: `${parts.join("\n\n")}\n`,
  };
}
