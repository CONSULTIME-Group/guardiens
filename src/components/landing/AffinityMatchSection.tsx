/**
 * Lot HOME11 (13/12/2026, retour de Jérémie sur la maquette : « plus de
 * critères pour l'illustrer, véhiculé, plutôt un couple de retraités, plutôt
 * actif ») : « Vous choisissez » raconte l'affinité critère par critère, entre
 * ce que décrit une propriétaire et ce que déclarent des gardiens. Chaque
 * critère affiché existe dans le moteur (product/affinite.md) : animaux,
 * profil souhaité (preferred_sitter_types), rythme de vie (life_pace),
 * présence (presence_expected), voiture (has_vehicle, quand la garde demande
 * une voiture), tabac (smoker_accepted et smoker), jardin (interests),
 * distance. Un critère seulement « proche » montre un score honnête.
 * Remplace ChoisirSection sur l'accueil.
 */
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { HOME_BTN_PRIMARY } from "@/components/landing/homeCta";

export type MatchLevel = "ok" | "near";

export interface MatchRow { criterion: string; owner: string; level: MatchLevel; sitter: string }

export const AFFINITY_MATCH_ROWS: readonly MatchRow[] = [
  { criterion: "Animaux", owner: "Un chien et deux chats", level: "ok", sitter: "Ont déjà gardé chiens et chats" },
  { criterion: "Profil souhaité", owner: "Un couple de retraités", level: "ok", sitter: "Couple de retraités" },
  { criterion: "Rythme de vie", owner: "Plutôt calme", level: "near", sitter: "Plutôt actif" },
  { criterion: "Présence", owner: "Quelqu'un là dans la journée", level: "ok", sitter: "Présents la journée" },
  { criterion: "Voiture", owner: "Maison isolée, voiture utile", level: "ok", sitter: "Véhiculés" },
  { criterion: "Tabac", owner: "Non-fumeur", level: "ok", sitter: "Non-fumeurs" },
  { criterion: "Jardin", owner: "Un potager à arroser", level: "ok", sitter: "Aiment jardiner" },
  { criterion: "Distance", owner: "Le plus près possible", level: "ok", sitter: "À 12 km" },
] as const;

/** Score de l'exemple, affiché dans l'anneau. */
export const AFFINITY_MATCH_SCORE = 88;

function MatchBadge({ level, small = false }: { level: MatchLevel; small?: boolean }) {
  const size = small ? "h-5 w-5 text-[11px]" : "h-7 w-7 text-[15px]";
  return level === "ok" ? (
    <span role="img" aria-label="Correspond" className={`inline-flex ${size} flex-none items-center justify-center rounded-full bg-primary/10 font-bold text-primary`}>&#10003;</span>
  ) : (
    <span role="img" aria-label="Proche" className={`inline-flex ${size} flex-none items-center justify-center rounded-full bg-terra-soft font-bold text-terra`}>&#8776;</span>
  );
}

/** Lot AFF1 : au téléphone, quatre critères se lisent d'emblée, les quatre autres se déplient. */
const PHONE_FIRST = ["Animaux", "Rythme de vie", "Présence", "Distance"];

function PhoneRow({ row }: { row: MatchRow }) {
  return (
    <li className="flex justify-between gap-4 border-t border-border py-2.5 font-body text-base leading-snug text-foreground">
      <span><span className="sr-only">{row.criterion} : </span>{row.owner}</span>
      <span className={`text-right font-semibold ${row.level === "ok" ? "text-primary" : "text-terra"}`}>{row.sitter}<span className="sr-only">, {row.level === "ok" ? "correspond" : "proche"}</span></span>
    </li>
  );
}

/** Lot AFF1 (27/12/2026, maquette « Accueil, retouches ») : l'exemple en une carte, sous 768 px. */
function PhoneCard({ score }: { score: number }) {
  const rows = (first: boolean) => AFFINITY_MATCH_ROWS.filter((r) => PHONE_FIRST.includes(r.criterion) === first).map((r) => <PhoneRow key={r.criterion} row={r} />);
  return (
    <div data-testid="affinity-phone" className="mt-6 rounded-[20px] bg-card px-5 pb-2 pt-5 shadow-[0_10px_24px_rgba(29,27,22,.07)] md:hidden">
      <div className="flex items-center gap-4">
        <div role="img" aria-label={`Affinité ${score} pour cent`} className="flex h-24 w-24 flex-none items-center justify-center rounded-full" style={{ background: `conic-gradient(hsl(var(--primary)) ${score}%, hsl(var(--muted)) ${score}%)` }}>
          <span className="flex h-[78px] w-[78px] items-center justify-center rounded-full bg-card font-heading text-2xl font-bold text-foreground">{score} %</span>
        </div>
        <p className="font-body text-base leading-snug text-foreground"><strong className="block font-heading text-xl font-bold leading-tight">Camille part dix jours.</strong>Annie et Gérard aiment garder.</p>
      </div>
      <ul className="mt-4">{rows(true)}</ul>
      <details onToggle={(event) => { if (event.currentTarget.open) void trackEvent("home_affinity_unfolded", { source: "landing" }); }}>
        <summary className="flex min-h-12 cursor-pointer items-center border-t border-border font-body text-base font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Voir les huit critères</summary>
        <ul>{rows(false)}</ul>
        <p className="border-t border-border py-3 font-body text-[15px] leading-relaxed text-muted-foreground">Chaque critère compte selon son importance pour la garde. Un critère laissé vide reste neutre.</p>
      </details>
    </div>
  );
}

export function AffinityMatchSection() {
  const { isAuthenticated } = useAuth();
  const score = AFFINITY_MATCH_SCORE;
  return (
    <section id="vous-choisissez" className="scroll-mt-24 bg-background py-14 md:py-[68px]" aria-labelledby="affinity-match-title">
      <div className="lp-wide">
        <p className="mb-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-terra">Vous choisissez</p>
        <h2 id="affinity-match-title" className="max-w-3xl font-heading text-[28px] md:text-[42px] font-bold leading-[1.12] text-foreground text-balance">
          Choisir son gardien, avec le score d'affinité
        </h2>
        <p className="mt-3 max-w-2xl font-body text-base md:text-lg leading-relaxed text-muted-foreground">
          Vous décrivez qui vous voulez chez vous, Guardiens montre ce qui vous rapproche, critère par critère.<span className="hidden md:inline"> Voici Camille, et Annie et Gérard.</span>
        </p>
        <PhoneCard score={score} />
        <div className="mt-8 hidden items-start gap-8 md:grid md:grid-cols-[230px_minmax(0,1fr)] md:gap-10">
          <div className="text-center">
            <div
              role="img"
              aria-label={`Affinité ${score} pour cent`}
              className="mx-auto flex h-[150px] w-[150px] items-center justify-center rounded-full"
              style={{ background: `conic-gradient(hsl(var(--primary)) 0%, #7C8A45 ${Math.round(score * 0.57)}%, #C8A24B ${score}%, hsl(var(--muted)) ${score}%)` }}
            >
              <div className="flex h-[124px] w-[124px] flex-col items-center justify-center rounded-full bg-background">
                <span className="font-heading text-4xl font-bold leading-none text-foreground">{score} %</span>
                <span className="font-body text-[13px] text-muted-foreground">Affinité</span>
              </div>
            </div>
            <p className="mx-auto mt-3.5 max-w-[210px] font-body text-[15px] text-muted-foreground">
              Chaque critère compte selon son importance pour la garde. Un critère laissé vide reste neutre.
            </p>
            <p className="mt-4 flex items-center justify-center gap-4 font-body text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><MatchBadge level="ok" small /> Correspond</span>
              <span className="inline-flex items-center gap-1.5"><MatchBadge level="near" small /> Proche</span>
            </p>
          </div>
          <div className="rounded-[6px_20px_20px_6px] bg-card px-5 pb-3 pt-5 shadow-[0_10px_24px_rgba(29,27,22,.07)] md:px-7">
            <table className="w-full border-collapse text-left font-body text-[15px] md:text-base">
              <caption className="sr-only">Correspondance critère par critère entre Camille et Annie et Gérard</caption>
              <thead>
                <tr>
                  <th scope="col" className="pb-3 pr-2 align-bottom font-heading text-lg md:text-[21px] font-bold leading-tight text-foreground">Camille part dix jours</th>
                  <th scope="col" className="w-10 pb-3 md:w-12"><span className="sr-only">Correspondance</span></th>
                  <th scope="col" className="pb-3 pl-2 align-bottom font-heading text-lg md:text-[21px] font-bold leading-tight text-foreground">Annie et Gérard aiment garder</th>
                </tr>
              </thead>
              <tbody>
                {AFFINITY_MATCH_ROWS.map((row) => (
                  <tr key={row.criterion} className="border-t border-border">
                    <td className="py-2.5 pr-2 align-middle">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-terra">{row.criterion}</span>
                      {row.owner}
                    </td>
                    <td className="py-2.5 text-center align-middle"><MatchBadge level={row.level} /></td>
                    <td className="py-2.5 pl-2 align-middle text-foreground">{row.sitter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-6 md:mt-8 max-w-3xl font-body text-base md:text-lg leading-relaxed text-foreground">
          Camille lit leur profil et leurs avis, leur écrit, et choisit. Écusson « Identité vérifiée » pour les profils contrôlés, avis publiés après chaque garde, rencontre avant si vous le souhaitez.
        </p>
        {!isAuthenticated && (
          <div className="mt-7">
            <Link
              to="/inscription"
              onClick={() => { void trackEvent("cta_signup_clicked", { metadata: { location: "vous-choisissez" } }); }}
              className={HOME_BTN_PRIMARY}
            >
              Décrire mon gardien idéal
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
