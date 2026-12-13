/**
 * Lot CLE2 (08/12/2026, maquette Claude Design « CLE2 Grades », page publique
 * refaite après l'audit du 08/12 et validée par Jérémie) : « Les grades
 * Guardiens ».
 *
 * Quatre blocs : réponse directe, six grades en escalier (seuils repliés),
 * « Comment un geste devient confirmé », cinq questions fréquentes (JSON-LD
 * FAQPage), puis l'appel à créer un compte. La page reste en noindex tant que
 * le drapeau keys_enabled est fermé ; elle s'indexe à l'ouverture.
 */
import { Link } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import { useAuth } from "@/contexts/AuthContext";
import { SITE_URL } from "@/lib/seo";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { KEYS_FLAG } from "@/hooks/useKeysGrades";
import { GRADES, GRADES_PAGE_PATH, emblemSrc } from "@/lib/keysGrades";

export const GRADES_PAGE_TITLE = "Les grades Guardiens";
const META_TITLE = "Les grades Guardiens : des points et des gestes confirmés";
const META_DESCRIPTION =
  "Un grade Guardiens montre ce qu'un membre a déjà fait sur le site, et ce que d'autres membres ont confirmé. Six grades, de Nouvelle tête à Maire de cœur.";
export const GRADES_LEDE =
  "Un grade Guardiens montre ce qu'un membre a déjà fait sur le site, et ce que d'autres membres ont confirmé. Il s'affiche sur son profil, à côté de son prénom.";

const TAGS: Record<number, { label: string; confirmed: boolean }> = {
  1: { label: "Visible de vous seul", confirmed: false },
  2: { label: "Confirmé par un membre", confirmed: true },
  3: { label: "Confirmé par d'autres membres", confirmed: true },
  4: { label: "Confirmé par d'autres membres", confirmed: true },
  5: { label: "Confirmé par d'autres membres", confirmed: true },
  6: { label: "Confirmé par d'autres membres", confirmed: true },
};

/** Lot CLE11 : une seule échelle, gardien comme propriétaire (miroir de GRADE_LADDER). */
export const GRADE_SEUILS: Array<{ grade: string; points: string; required: string }> = [
  { grade: "Visage connu", points: "50 points", required: "1 geste confirmé" },
  { grade: "Figure du quartier", points: "150 points", required: "3 gestes confirmés, sur 4 semaines actives" },
  { grade: "Pilier", points: "400 points", required: "6 gestes confirmés, dont 2 gardes notées" },
  { grade: "Légende", points: "1 000 points", required: "12 gestes confirmés, dont 5 gardes notées, dans 2 familles" },
  { grade: "Maire de cœur", points: "2 000 points", required: "25 gestes confirmés, dont 10 gardes notées, dans les 3 familles" },
]

const STEPS = [
  { title: "Une garde ou un coup de main a lieu", text: "Entre deux membres de Guardiens, organisé par la messagerie." },
  { title: "L'autre personne confirme", text: "Elle laisse un avis après la garde, ou valide le coup de main reçu." },
  { title: "Le geste compte comme confirmé", text: "Il fait monter le grade, et il s'ajoute au parcours visible sur le profil." },
];

export const GRADES_FAQ: Array<{ q: string; a: string }> = [
  {
    q: "Que prouve un grade ?",
    a: "Dès Visage connu, un grade montre des gestes confirmés par les membres concernés : une garde notée, un coup de main réalisé, une sortie tenue, une balade publiée. Les points mesurent l'activité, les gestes confirmés portent la confiance.",
  },
  {
    q: "Qui confirme un geste ?",
    a: "L'autre personne concernée : le propriétaire ou le gardien après une garde, la personne aidée après un coup de main, les participants après une sortie.",
  },
  {
    q: "Et un membre qui débute ?",
    a: "Il commence avec la clé Nouvelle tête, visible de lui seul. Sa présentation, ses photos et vos échanges par la messagerie vous aident à le connaître : le grade est un repère parmi d'autres.",
  },
  {
    q: "Qui voit mon grade ?",
    a: "Les membres qui consultent votre profil, à partir de Visage connu. Vos points restent visibles de vous seul, et un réglage vous permet de masquer votre grade.",
  },
  {
    q: "Le grade change-t-il l'ordre des gardiens proposés ?",
    a: "Les gardiens proposés sont classés par affinité avec votre annonce. Le grade s'affiche à côté de chacun, comme repère.",
  },
];

export function gradesJsonLd(siteUrl: string) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: GRADES_FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: GRADES_PAGE_TITLE, item: `${siteUrl}${GRADES_PAGE_PATH}` },
      ],
    },
  ];
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="h-px w-5 bg-[#8A5D3B]" />
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A5D3B]">{children}</p>
    </div>
  );
}

function GradeName({ name, withCommune }: { name: string; withCommune: boolean }) {
  if (!withCommune) return <>{name}</>;
  return (
    <>
      {name} de <em className="font-medium italic">votre commune</em>
    </>
  );
}

export default function GradesGuardiens() {
  const flag = useFeatureFlag(KEYS_FLAG);
  const open = flag.enabled === true;
  const { user } = useAuth();
  return (
    <>
      <PageMeta
        title={META_TITLE}
        description={META_DESCRIPTION}
        path={GRADES_PAGE_PATH}
        canonical={`${SITE_URL}${GRADES_PAGE_PATH}`}
        noindex={!open}
        jsonLd={gradesJsonLd(SITE_URL)}
      />
      <div className="container mx-auto max-w-6xl min-w-0 px-4 py-8 md:py-14" data-testid="grades-page">
        <div className="flex flex-col gap-[34px] md:gap-[52px]">
          <header className="flex max-w-3xl flex-col gap-3.5">
            <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground">
              <Link to="/" className="text-primary underline-offset-4 hover:underline">Accueil</Link> · {GRADES_PAGE_TITLE}
            </nav>
            <h1 className="font-heading text-4xl font-semibold leading-tight md:text-[52px]">{GRADES_PAGE_TITLE}</h1>
            <p className="text-[17px] leading-relaxed text-foreground/85 md:text-xl" data-testid="grades-lede">{GRADES_LEDE}</p>
          </header>

          <section aria-labelledby="grades-marches" className="flex flex-col gap-[22px]">
            <Eyebrow>Six grades</Eyebrow>
            <h2 id="grades-marches" className="font-heading text-[26px] font-semibold md:text-3xl">De la première clé à la clé de la ville</h2>
            <ol className="relative flex flex-col gap-[22px] md:flex-row md:items-stretch md:gap-3" data-testid="grades-ladder">
              {GRADES.map((g) => {
                const tag = TAGS[g.level];
                return (
                  <li
                    key={g.level}
                    className="flex md:flex-1 md:flex-col md:justify-end"
                    style={{ ["--h" as string]: `${240 + (g.level - 1) * 34}px` }}
                  >
                    <div
                      className={`flex w-full gap-3.5 rounded-[18px] border p-4 md:min-h-[var(--h)] md:flex-col md:gap-2 md:rounded-b-md ${
                        tag.confirmed ? "border-[#CFE1D5] bg-[#F3F8F4]" : "border-border bg-card"
                      }`}
                    >
                      <img src={emblemSrc(g.level, 96)} alt="" width={64} height={64} loading="lazy" className="h-14 w-14 shrink-0 md:h-16 md:w-16" />
                      <div className="flex flex-1 flex-col gap-1.5">
                        <p className="text-xs font-bold text-[#8A5D3B]">Grade {g.level}</p>
                        <h3 className="font-heading text-[19px] font-semibold leading-snug">
                          <GradeName name={g.name} withCommune={g.withCommune} />
                        </h3>
                        <p className="text-[14.5px] leading-relaxed">{g.proof}</p>
                        <span
                          className={`mt-auto self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            tag.confirmed ? "bg-[#E7F0EA] text-primary" : "bg-[#F1ECE4] text-muted-foreground"
                          }`}
                        >
                          {tag.label}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="text-sm text-muted-foreground">Le nom de votre commune s'affiche dans les trois derniers grades.</p>
            {/* Lot CLE12 : seuils visibles d'emblée, la règle obligatoire se lit sans clic. */}
            <section className="rounded-2xl border border-border bg-card px-[18px] py-4" data-testid="grades-thresholds" aria-labelledby="grades-thresholds-h">
              <h3 id="grades-thresholds-h" className="text-[15px] font-semibold text-foreground">Les seuils de chaque grade</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-[15px]">
                  <thead>
                    <tr className="text-left text-[13px] text-muted-foreground">
                      <th scope="col" className="pb-2 pr-3.5 font-semibold">Grade</th>
                      <th scope="col" className="px-3.5 pb-2 font-semibold">Points</th>
                      <th scope="col" className="pb-2 pl-3.5 font-semibold">Obligatoire, en plus des points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {GRADE_SEUILS.map((s) => (
                      <tr key={s.grade} className="border-t border-border">
                        <td className="py-3 pr-3.5 font-semibold">{s.grade}</td>
                        <td className="px-3.5 py-3">{s.points}</td>
                        <td className="py-3 pl-3.5">{s.required}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-sm text-muted-foreground">La même échelle pour les gardiens et les propriétaires. Un geste confirmé : une garde notée par l'autre membre, un coup de main réalisé, une sortie tenue, une balade publiée.</p>
            </section>
          </section>

          <section aria-labelledby="grades-confirme" className="flex flex-col gap-[22px] rounded-[20px] border border-border bg-card p-[22px] md:p-[34px]">
            <h2 id="grades-confirme" className="font-heading text-2xl font-semibold md:text-[28px]">Comment un geste devient confirmé</h2>
            <ol className="flex flex-col gap-[22px] md:flex-row md:gap-[34px]">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex flex-1 items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg text-primary-foreground" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1 pt-1.5">
                    <p className="text-base font-semibold">{s.title}</p>
                    <p className="text-[15px] leading-relaxed text-foreground/80">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="grades-faq" className="flex max-w-[820px] flex-col gap-3.5">
            <h2 id="grades-faq" className="font-heading text-2xl font-semibold md:text-[28px]">Questions fréquentes</h2>
            {GRADES_FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="rounded-2xl border border-border bg-card px-[18px] py-4">
                <summary className="min-h-[24px] cursor-pointer text-base font-semibold">{f.q}</summary>
                <p className="mt-2.5 text-[15px] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </section>

          <section className="flex flex-col items-start justify-between gap-[22px] rounded-[20px] bg-foreground p-[26px] text-background md:flex-row md:items-center md:p-[34px]">
            <div className="flex max-w-[620px] flex-col gap-1.5">
              <h2 className="font-heading text-2xl font-semibold md:text-[28px]">{user ? "Votre clé, et la suivante" : "Votre première clé vous attend"}</h2>
              <p className="text-base leading-relaxed opacity-90">
                {user
                  ? "Votre grade, ce qui manque pour le suivant et les gestes de la semaine sont dans votre centre de récompenses."
                  : "Créez votre compte, puis faites un premier geste avec un autre membre : une garde, un coup de main, une sortie ou une balade. Vous devenez Visage connu."}
              </p>
            </div>
            <Link
              to={user ? "/recompenses" : "/inscription"}
              data-testid="grades-final-cta"
              className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-background px-6 text-[15px] font-bold text-foreground hover:bg-background/90"
            >
              {user ? "Voir mon centre de récompenses" : "Créer mon compte"}
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
