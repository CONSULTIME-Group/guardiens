/**
 * Lot CLE2 (08/12/2026, maquette Claude Design « CLE2 Grades » validée le
 * 08/12) : bloc « Vos clés » du tableau de bord, téléphone et colonne de droite.
 *
 * Grade, clé et points du membre (visibles de lui seul), barre vers le grade
 * suivant, prochain geste, lien vers la page publique. Au niveau 1, le bloc dit
 * comment devenir Visage connu, premier grade affiché sur le profil.
 * Rendu seulement drapeau keys_enabled ouvert (ou compte admin).
 */
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled, useMyGrade, useMyQuests } from "@/hooks/useKeysGrades";
import { hasQuests } from "@/lib/keysQuests";
import {
  GRADES_PAGE_PATH,
  gradeDef,
  gradeTitle,
  nextGesture,
  nextGrade,
} from "@/lib/keysGrades";
import DashEyebrow from "@/components/dashboard/owner/DashEyebrow";
import { GradeEmblem } from "./GradeInfo";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function KeysDashboardCard({ role }: { role: "owner" | "sitter" }) {
  const { enabled } = useKeysEnabled();
  const { user } = useAuth();
  const { grade } = useMyGrade();
  // Lot CLE3 : les quêtes de la semaine remplacent « Votre prochain geste ».
  const { quests } = useMyQuests();
  if (!enabled || !grade || !user) return null;

  const level = Math.max(1, Math.min(6, grade.level || 1));
  const def = gradeDef(level);
  const next = nextGrade(grade);
  const gesture = nextGesture({
    grade,
    role,
    identityVerified: !!user.identityVerified,
    profileCompletion: user.profileCompletion ?? 0,
  });
  const pct = next ? Math.round(((grade.points - next.from) / Math.max(1, next.to - next.from)) * 100) : 100;
  const width = `${Math.max(4, Math.min(100, pct))}%`;
  const nextTitle = next ? gradeTitle(next.level, grade.commune) : null;

  return (
    <section
      aria-labelledby="vos-cles-titre"
      data-testid="keys-dashboard-card"
      className="rounded-[22px] bg-card border border-border p-[22px]"
    >
      <div className="flex items-center justify-between">
        <h2 id="vos-cles-titre" className="sr-only">Vos clés</h2>
        <DashEyebrow>Vos clés</DashEyebrow>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Comment fonctionnent les points"
              className="-my-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              data-testid="keys-info-button"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v6M12 7.5v.5" />
              </svg>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[300px] rounded-2xl border-0 bg-foreground p-[18px] text-background">
            <p className="text-[14px] leading-relaxed">
              Chaque geste utile rapporte des points : publier une annonce, garder une maison, donner un coup de main,
              organiser une sortie, partager une balade. Vos points restent visibles de vous seul.
            </p>
            <p className="mt-2 text-[14px] leading-relaxed">
              Votre grade monte avec vos points. À partir de Pilier, il demande aussi des faits confirmés : une garde
              compte quand l'autre personne a laissé son avis.
            </p>
          </PopoverContent>
        </Popover>
      </div>

      <div className="mt-[14px] flex items-center gap-[14px]">
        <GradeEmblem level={level} city={grade.commune} size={72} srcSize={320} />
        <div className="min-w-0">
          <p className="font-heading text-[22px] font-semibold leading-tight text-foreground" data-testid="keys-grade-title">
            {gradeTitle(level, grade.commune)}
          </p>
          <p className="mt-0.5 text-[13.5px] font-semibold text-[#8A5D3B]">
            {def.key} · {fmt(grade.points)} point{grade.points > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {next && (
        <div className="mt-[14px]">
          <div
            role="progressbar"
            aria-valuemin={next.from}
            aria-valuemax={next.to}
            aria-valuenow={Math.min(grade.points, next.to)}
            aria-label={`Progression vers ${nextTitle}`}
            className="h-2.5 overflow-hidden rounded-full bg-[#EDE6DB]"
          >
            <div className="h-full rounded-full bg-primary" style={{ width }} />
          </div>
          {level === 1 ? (
            <p className="mt-2 text-[14px] leading-snug text-foreground" data-testid="keys-next-line">
              50 points et un premier geste confirmé (une garde notée par l'autre membre, un coup de main réalisé, une sortie tenue ou une balade publiée après relecture) :
              vous devenez <strong className="font-semibold">Visage connu</strong>, et votre grade s'affiche sur votre profil.
            </p>
          ) : (
            <p className="mt-2 text-[14px] leading-snug text-foreground" data-testid="keys-next-line">
              {next.pointsLeft > 0
                ? <>Encore {fmt(next.pointsLeft)} point{next.pointsLeft > 1 ? "s" : ""}</>
                : <>Vos points sont là</>}
              {next.extra ? <>, et {next.extra},</> : null} pour devenir <strong className="font-semibold">{nextTitle}</strong>.
            </p>
          )}
        </div>
      )}

      {!hasQuests(quests) && (
      <div className="mt-[14px] rounded-[14px] bg-[#F6EFE6] px-[14px] py-[12px]">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">Votre prochain geste</p>
        <Link
          to={gesture.href}
          className="mt-1 inline-flex min-h-[44px] items-center text-[14.5px] font-semibold text-foreground hover:underline underline-offset-4"
          data-testid="keys-next-gesture"
        >
          {gesture.text}
          <span className="ml-1.5 font-semibold text-primary">(+{gesture.points} points)</span>
        </Link>
      </div>
      )}

      <Link
        to={GRADES_PAGE_PATH}
        className="mt-[6px] inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-primary hover:underline underline-offset-4"
      >
        Voir les six grades
      </Link>
    </section>
  );
}
