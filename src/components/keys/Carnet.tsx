/**
 * Lot CLE8 (10/12/2026, maquette « Proposition du 10/12 : annonce et carnet »,
 * « ok go tout » de Jérémie) : le carnet des clés.
 *
 * - KeysHeaderChip : la pastille « Mes récompenses » de l'en-tête téléphone (clé du grade,
 *   anneau de progression), visible partout pour un membre connecté.
 * - KeysCarnetBand : le bandeau unique du tableau de bord (remplace « Vos
 *   clés » et « Votre coin »).
 * - KeysWeekIdea : une seule idée de la semaine sur le tableau de bord
 *   (remplace « Vos quêtes de la semaine »), les autres dans le carnet.
 * - Lot CLE9 (10/12/2026, maquette v2 « Mes récompenses, en trois temps ») :
 *   KeysIdentityBits (grade et clé dans la carte d'identité de la barre
 *   latérale) et CarnetSection (cadre des cartes). La page elle-même est dans
 *   Rewards.tsx.
 *
 * Tout est rendu drapeau keys_enabled ouvert, ou pour un compte admin (recette).
 */
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled, useMyGrade, useMyQuests } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc, gradeTitle } from "@/lib/keysGrades";
import { hasQuests, questHref, type MemberQuest } from "@/lib/keysQuests";
import { CARNET_LABEL, CARNET_PATH, chipAriaLabel, gradeProgress, nextGradeShort } from "@/lib/keysCarnet";

/** Bord bas déchiré d'une page de carnet. */
export const TORN_BOTTOM =
  "polygon(0 0, 100% 0, 100% 96%, 93% 99%, 86% 96.8%, 78% 99.4%, 70% 97.2%, 61% 99.3%, 53% 96.9%, 45% 99.1%, 37% 97.2%, 28% 99.4%, 20% 97.3%, 11% 99.2%, 4% 97%, 0 98.6%)";

export const PAPER = "#FBF6EC";
export const GOLD = "#B8892F";
export const BROWN = "#8A5D3B";

export function useCarnet() {
  const { enabled } = useKeysEnabled();
  const { user } = useAuth();
  const { grade } = useMyGrade();
  return { enabled: enabled && !!user, grade, user };
}

/* ------------------------------------------------------------------ */
/* Pastille de l'en-tête                                               */
/* ------------------------------------------------------------------ */

export function KeysHeaderChip({ compact = false }: { compact?: boolean }) {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const pct = gradeProgress(grade);
  return (
    <Link
      to={CARNET_PATH}
      aria-label={chipAriaLabel(grade)}
      data-testid="keys-header-chip"
      onClick={() => trackEvent("keys_chip_clicked", { metadata: { level } })}
      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#D9C7B0] bg-[#FBF6EC] py-1 pl-1 pr-2.5 text-foreground no-underline hover:border-[#C9B394]"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full"
        style={{ background: `conic-gradient(${GOLD} 0 ${pct}%, #E8DCC8 ${pct}% 100%)` }}
      >
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full" style={{ background: PAPER }}>
          <img src={emblemSrc(level, 48)} alt="" width={26} height={26} className="h-[26px] w-[26px] object-contain" />
        </span>
      </span>
      {!compact && <span className="text-[13px] font-semibold">{CARNET_LABEL}</span>}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Tableau de bord                                                     */
/* ------------------------------------------------------------------ */

export function KeysCarnetBand({ role }: { role?: "owner" | "sitter" } = {}) {
  const { enabled, grade } = useCarnet();
  // Lot CLE10 : un seul bloc du jeu sur le tableau de bord, l'idée de la semaine en fait partie.
  const { quests } = useMyQuests();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const pct = gradeProgress(grade);
  const short = nextGradeShort(grade);
  const idea = quests && hasQuests(quests)
    ? [...quests.quests].sort((x, y) => x.rank - y.rank).find((q) => q.status === "open" && questHref(q))
    : undefined;
  return (
    <section aria-label={CARNET_LABEL} className="shadow-[0_6px_14px_rgba(90,60,30,0.08)]" style={{ background: PAPER, clipPath: TORN_BOTTOM }} data-testid="keys-carnet-block">
      <Link
        to={CARNET_PATH}
        data-testid="keys-carnet-band"
        onClick={() => trackEvent("keys_band_clicked", { metadata: { level } })}
        className={`flex items-center gap-3.5 px-4 pt-4 text-foreground no-underline ${idea ? "pb-3" : "pb-6"}`}
      >
        <img src={emblemSrc(level, 96)} alt="" width={70} height={70} className="h-[70px] w-[70px] shrink-0 -rotate-[8deg] object-contain" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: BROWN }}>{CARNET_LABEL}</span>
          <span className="font-heading text-[21px] font-semibold leading-tight" data-testid="keys-band-title">{gradeTitle(level, grade.commune)}</span>
          {short && (
            <>
              <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-[#E8DCC8]">
                <span className="block h-full rounded-full" style={{ width: `${Math.max(4, pct)}%`, background: GOLD }} />
              </span>
              <span className="text-[13px] text-muted-foreground" data-testid="keys-band-next">{short}</span>
            </>
          )}
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-primary">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </Link>
      {idea && (
        <Link
          to={questHref(idea)!}
          onClick={() => trackEvent("keys_quest_clicked", { source: "/dashboard", metadata: { code: idea.code, rank: idea.rank, role } })}
          className="mx-4 flex min-h-12 items-center gap-2.5 border-t border-dashed border-[#DCCDB6] pb-6 pt-2.5 text-foreground no-underline"
          data-testid="keys-week-idea"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[12px] text-muted-foreground">Le geste de la semaine</span>
            <span className="text-[14.5px] font-semibold leading-snug">{idea.title}</span>
          </span>
          <span className="whitespace-nowrap font-heading text-base font-semibold" style={{ color: BROWN }}>+{idea.points} points</span>
        </Link>
      )}
    </section>
  );
}

function sortedQuests(list: MemberQuest[]): MemberQuest[] {
  return [...list].sort((a, b) => a.rank - b.rank);
}

/* ------------------------------------------------------------------ */
/* Barre latérale : grade sous le prénom, clé sur l'avatar             */
/* ------------------------------------------------------------------ */

/**
 * Lot CLE9 : morceaux de la carte d'identité de la barre latérale.
 * « badge » pose la clé du grade sur l'avatar, « line » écrit le grade sous le
 * prénom, en lien vers Mes récompenses.
 */
export function KeysIdentityBits({ part }: { part: "badge" | "line" }) {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  if (part === "badge") {
    return (
      <img
        src={emblemSrc(level, 48)}
        alt=""
        width={24}
        height={24}
        className="pointer-events-none absolute -bottom-1.5 -right-2 h-6 w-6 object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.18)]"
        data-testid="sidebar-identity-key"
      />
    );
  }
  return (
    <Link
      to={CARNET_PATH}
      onClick={() => trackEvent("keys_chip_clicked", { metadata: { level, place: "sidebar" } })}
      className="block truncate font-heading text-[13.5px] italic leading-snug no-underline hover:underline underline-offset-2"
      style={{ color: BROWN }}
      data-testid="sidebar-identity-grade"
    >
      {gradeTitle(level, grade.commune)}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Cadre commun des cartes de la page                                  */
/* ------------------------------------------------------------------ */

/** Carte de la page Mes récompenses : papier clair, titre en Playfair, repère à droite. */
export function CarnetSection({
  id,
  title,
  sub,
  tone = "paper",
  children,
  testId,
  className = "",
}: {
  id: string;
  title: string;
  sub?: string | null;
  tone?: "paper" | "sand";
  children: React.ReactNode;
  testId?: string;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      data-testid={testId}
      className={`scroll-mt-24 flex min-w-0 flex-col gap-4 rounded-[20px] border border-[#EADFCD] p-5 lg:p-7 ${tone === "sand" ? "bg-[#F3EADC]" : "bg-[#FFFDF9]"} ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={`${id}-titre`} className="font-heading text-[21px] font-semibold leading-tight text-foreground">{title}</h3>
        {sub && <p className="shrink-0 text-right text-[13px] text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export { sortedQuests };
