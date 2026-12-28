/**
 * Lot GUI1 (26/12/2026) : page guide `/house-sitting`, règles pures.
 * Aucun chiffre n'est écrit ici : les comptes viennent de `seo_city_pages`
 * (recalculés chaque nuit) et des lectures de la page. Un compte absent se
 * tait, il ne s'affiche jamais à zéro ni avec une valeur de secours.
 */
import { CITIES } from "@/data/cities";
import { homeCityDisplay } from "@/lib/homeListingPlace";

export interface HubCityRow {
  city: string;
  slug: string;
  department: string | null;
  sitter_count: number | null;
  nearby_sitter_count: number | null;
}

export interface HubCity {
  city: string;
  slug: string;
  department: string;
  sitters: number | null;
  nearby: number | null;
}

/** Villes en vue sur la page : les mieux pourvues en gardiens ce jour-là. */
export const HUB_TOP_CITIES = 12;

const nameKey = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").replace(/[^a-z0-9]+/g, " ").trim();

/** Villes de la base, complétées par les villes statiques : la liste tient même si la lecture échoue. */
export function hubCities(rows: readonly HubCityRow[]): HubCity[] {
  const bySlug = new Map<string, HubCity>();
  for (const c of CITIES) bySlug.set(c.slug, { city: c.name, slug: c.slug, department: c.department, sitters: null, nearby: null });
  for (const r of rows) {
    const known = bySlug.get(r.slug);
    bySlug.set(r.slug, {
      city: known?.city ?? homeCityDisplay(r.city),
      slug: r.slug,
      department: known?.department || r.department || "Autres",
      sitters: r.sitter_count,
      nearby: r.nearby_sitter_count,
    });
  }
  return [...bySlug.values()];
}

export function hubTopCities(cities: readonly HubCity[], max = HUB_TOP_CITIES): HubCity[] {
  return cities
    .filter((c) => (c.sitters ?? 0) > 0)
    .sort((a, b) => (b.sitters ?? 0) - (a.sitters ?? 0) || (b.nearby ?? 0) - (a.nearby ?? 0) || a.city.localeCompare(b.city, "fr"))
    .slice(0, max);
}

export function hubDepartments(cities: readonly HubCity[]): [string, HubCity[]][] {
  const map = new Map<string, HubCity[]>();
  for (const c of cities) map.set(c.department, [...(map.get(c.department) ?? []), c]);
  return [...map.entries()]
    .map(([dept, list]): [string, HubCity[]] => [dept, list.sort((a, b) => a.city.localeCompare(b.city, "fr"))])
    .sort((a, b) => a[0].localeCompare(b[0], "fr"));
}

/** « 63 gardiens », « 1 gardien ». */
export const sittersLabel = (n: number) => `${n.toLocaleString("fr-FR")} ${n > 1 ? "gardiens" : "gardien"}`;

/** « 114 autres à proximité », ou rien quand le compte manque ou vaut zéro. */
export const nearbyLabel = (n: number | null) =>
  n && n > 0 ? `${n.toLocaleString("fr-FR")} ${n > 1 ? "autres" : "autre"} à proximité` : null;

export const openSitsLabel = (n: number | null) =>
  n && n > 1 ? `Voir les ${n.toLocaleString("fr-FR")} gardes ouvertes` : "Voir les gardes ouvertes";

/** La page de la ville quand elle existe, sinon la recherche de gardiens autour de la ville saisie. */
export function hubSearchHref(value: string, cities: readonly HubCity[]): string {
  const wanted = nameKey(value);
  const matches = cities.filter((c) => nameKey(c.city) === wanted);
  // Deux communes du même nom (Saint-Denis) : la recherche laisse choisir.
  if (matches.length === 1) return `/house-sitting/${matches[0].slug}`;
  return `/recherche-gardiens?ville=${encodeURIComponent(value.trim())}`;
}

export const HUB_TITLE = "Home sitter, garde et gardiennage de maison | Guardiens";
export const HUB_DESCRIPTION =
  "Trouvez un home sitter près de chez vous : il habite votre maison pendant votre absence et s'occupe de vos animaux. Prix, étapes, villes. C'est gratuit.";
export const HUB_H1 = "Trouver un home sitter pour garder sa maison et ses animaux";

export const HUB_FAQ = [
  {
    q: "Home sitter, house sitter, gardien de maison : quelle différence ?",
    a: "Ces mots désignent la même personne : elle loge chez vous pendant votre absence et veille sur la maison et les animaux. Sur Guardiens, on dit gardien.",
  },
  {
    q: "Peut-on faire garder une maison sans animaux ?",
    a: "Oui. Le gardien relève le courrier, arrose les plantes, aère, et la maison reste habitée.",
  },
  {
    q: "Combien de temps peut durer une garde ?",
    a: "D'un week-end à plusieurs mois. Les dates et la présence attendue se décident ensemble.",
  },
  {
    q: "Faut-il prévenir son assurance habitation ?",
    a: "Oui, par prudence. Un message à votre assureur avant la garde permet de savoir ce que votre contrat couvre. Un modèle est à télécharger dans les documents Guardiens.",
  },
] as const;

export function hubJsonLd(cities: readonly HubCity[], site = "https://guardiens.fr") {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Villes couvertes par Guardiens",
      numberOfItems: cities.length,
      itemListElement: hubDepartments(cities)
        .flatMap(([, list]) => list)
        .map((c, i) => ({ "@type": "ListItem", position: i + 1, name: `Home sitter ${c.city}`, url: `${site}/house-sitting/${c.slug}` })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HUB_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
}
