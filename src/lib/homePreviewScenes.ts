/** Lot TDB2e : situations d'exemple de l'aperçu admin. Personnes inventées, aucune donnée de membre. */
import type { AffinitySitCard } from "@/hooks/useSitterTopAffinitySits";
import type { MembersAround } from "@/lib/homeAround";
import type { Idea } from "@/lib/perronRoom";
import type { HomeReview } from "@/lib/firstKey";
import type { MyGrade } from "@/lib/keysGrades";
import type { MemberQuest, MyQuests } from "@/lib/keysQuests";
import type { SitSignals } from "@/lib/homeV2";

export const PREVIEW_ID = "apercu";
const DAY = 86_400_000;
export const plusDays = (today: string, n: number) => new Date(Date.parse(`${today}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);

export type SceneKey = "profil" | "ruban" | "garde" | "geste_fait" | "loin" | "postule" | "avis" | "cle" | "dates" | "candidats" | "echange" | "en_ligne" | "avis_proprio";
export const SCENES: ReadonlyArray<{ key: SceneKey; space: "sitter" | "owner"; label: string }> = [
  { key: "profil", space: "sitter", label: "Nouveau membre, profil à compléter" },
  { key: "ruban", space: "sitter", label: "Le ruban à gagner" },
  { key: "garde", space: "sitter", label: "Ruban obtenu, première garde à trouver" },
  { key: "geste_fait", space: "sitter", label: "Geste de la semaine fait" },
  { key: "loin", space: "sitter", label: "Aucune garde à moins de 150 km" },
  { key: "postule", space: "sitter", label: "Candidature envoyée et lue" },
  { key: "avis", space: "sitter", label: "Garde finie, avis attendu" },
  { key: "cle", space: "sitter", label: "La clé est complète" },
  { key: "dates", space: "owner", label: "Des dates à publier" },
  { key: "candidats", space: "owner", label: "Trois candidats attendent" },
  { key: "echange", space: "owner", label: "Un échange en cours" },
  { key: "en_ligne", space: "owner", label: "Annonce en ligne, sans candidat" },
  { key: "avis_proprio", space: "owner", label: "Garde finie, avis attendu" },
];
export const sceneOf = (key: string | null) => SCENES.find((s) => s.key === key) ?? null;

const quest = (code: string, title: string, points: number, cta_label: string, cta_href: string, extra: Partial<MemberQuest> = {}): MemberQuest =>
  ({ id: code, code, rank: 1, status: "open", title, why: "", points, cta_label, cta_href, context: null, ...extra });

export interface SceneData {
  grade: MyGrade;
  quests: MyQuests;
  profile: { city: string; profile_completion: number; identity_verified: boolean; identity_verification_status: string };
  review: HomeReview | null;
}

export function sceneData(key: SceneKey, today: string): SceneData {
  const points = key === "profil" ? 5 : key === "ruban" ? 28 : key === "cle" ? 94 : 64;
  const level = key === "cle" ? 2 : 1;
  const postuler = quest("hiver_postuler", "Vacances d'hiver : postulez à une garde", 15, "Voir les gardes", "/search");
  const q: MemberQuest =
    key === "profil" ? quest("profil_complet", "Complétez votre profil", 10, "Compléter mon profil", "/profile")
    : key === "geste_fait" ? { ...postuler, status: "done", title: "Vous avez postulé à une garde" }
    : key === "postule" ? quest("poser_question", "Posez une question près de chez vous", 10, "Poser ma question", "/questions", { why: "Un vétérinaire, une promenade, une bonne adresse : quelqu'un du coin saura." })
    : key === "dates" || key === "avis_proprio" ? quest("hiver_publier", "Publiez vos dates", 30, "Publier mes dates", "/sits/create")
    : key === "candidats" || key === "echange" ? quest("repondre_candidats", "Répondez à vos candidats", 20, "Voir les candidatures", "/sits")
    : key === "en_ligne" ? quest("inviter_gardiens", "Invitez trois gardiens", 15, "Inviter", "/search")
    : postuler;
  const day = new Date(`${today}T12:00:00Z`).getUTCDay();
  const monday = plusDays(today, -((day + 6) % 7));
  return {
    grade: { level, sitter_level: level, owner_level: level, points, facts: key === "cle" ? 1 : 0, families: key === "cle" ? 1 : 0, published: false, owner_sits: 0, returning_sitter: false, active_weeks: 1, commune: "Annecy", show_grade: true },
    quests: { week_start: monday, next_week: plusDays(monday, 7), series: 1, quests: [q] },
    profile: { city: "Annecy", profile_completion: key === "profil" ? 30 : 80, identity_verified: key !== "profil" && key !== "ruban", identity_verification_status: key === "profil" || key === "ruban" ? "not_submitted" : "verified" },
    review: key === "avis" ? { name: "Claire", sitId: PREVIEW_ID, leads: false } : key === "avis_proprio" ? { name: "Nadia", sitId: PREVIEW_ID, leads: false } : null,
  };
}

export const PREVIEW_PHOTOS = { jardin: "/images/landing/annonce-maison-jardin.webp", lac: "/images/landing/annonce-maison-lac.webp", chalet: "/saison/hiver-chalet.webp" } as const;

/** Sorties et membres autour, pour toutes les situations. */
export const previewIdea = (today: string): Idea => ({ state: "ask", activity: "randonnee", category: "balades", month: `${plusDays(today, 20).slice(0, 7)}-01`, city: "Annecy", others: 8, perron: null, people: 0 });
export const previewAround: MembersAround = {
  city: "Annecy", members: 27, tastes: [{ activity: "randonnee", n: 8 }, { activity: "jardinage", n: 6 }, { activity: "cuisine", n: 5 }],
  people: [["Nadia", 12], ["Rania", 14], ["Karim", 17], ["Paul", 6], ["Inès", 21]].map(([first_name, km], i) => ({ id: `apercu-g${i}`, first_name, km, avatar_url: null })) as MembersAround["people"],
};

export function previewSits(today: string, far = false): AffinitySitCard[] {
  const one = (id: string, owner: string, city: string, from: number, len: number, km: number, species: string[], score: number, photo: string) =>
    ({ id, title: null, city, owner_first_name: owner, start_date: plusDays(today, from), end_date: plusDays(today, from + len), distance_km: km, pet_species: species, house_photo_url: photo, pet_photo_url: null, environments: [], affinity: { score, scoreReliable: true, total: 6, comparedCriteria: 6, comparedCount: 6 } }) as unknown as AffinitySitCard;
  if (far) return [
    one("apercu-1", "Claire", "Mirepoix", 22, 15, 480, ["cat"], 88, PREVIEW_PHOTOS.lac),
    one("apercu-2", "Hugo", "Quimper", 45, 15, 850, ["dog"], 81, PREVIEW_PHOTOS.jardin),
  ];
  return [
    one("apercu-1", "Laurence", "Chasselay", 14, 11, 15, ["dog"], 82, PREVIEW_PHOTOS.jardin),
    one("apercu-2", "Sophie", "Talloires", 30, 9, 13, ["dog", "cat", "cat"], 78, PREVIEW_PHOTOS.lac),
    one("apercu-3", "Marc", "La Clusaz", 45, 7, 32, ["cat"], 74, PREVIEW_PHOTOS.chalet),
  ];
}

export const previewSignals: SitSignals[] = [
  { sit_id: "apercu-1", views_7d: 15, members: 82, no_application: false, notified: null },
  { sit_id: "apercu-2", views_7d: 13, members: 37, no_application: false, notified: null },
  { sit_id: "apercu-3", views_7d: 9, members: 21, no_application: true, notified: null },
  { sit_id: PREVIEW_ID, views_7d: 12, members: 31, no_application: true, notified: 48 },
] as SitSignals[];
