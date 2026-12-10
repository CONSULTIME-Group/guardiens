/**
 * Lot CLE8 (10/12/2026, maquette « Proposition du 10/12 : annonce et carnet »,
 * « ok go tout » de Jérémie) : le carnet des clés.
 *
 * - KeysHeaderChip : la pastille « Mes clés » de l'en-tête (clé du grade,
 *   anneau de progression), visible partout pour un membre connecté.
 * - KeysCarnetBand : le bandeau unique du tableau de bord (remplace « Vos
 *   clés » et « Votre coin »).
 * - KeysWeekIdea : une seule idée de la semaine sur le tableau de bord
 *   (remplace « Vos quêtes de la semaine »), les autres dans le carnet.
 * - CarnetHero, CarnetNav, WeekSection, CarnetBareme : la page /recompenses.
 *
 * Tout est rendu drapeau keys_enabled ouvert, ou pour un compte admin (recette).
 */
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysEnabled, useMyGrade, useMyQuests } from "@/hooks/useKeysGrades";
import { useMyCoin } from "@/hooks/useKeysCoin";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc, gradeDef, gradeTitle, GRADES_PAGE_PATH, nextGrade } from "@/lib/keysGrades";
import { hasQuests, questHref, type MemberQuest } from "@/lib/keysQuests";
import { formatFirstName } from "@/lib/formatFirstName";
import {
  CARNET_BAREME,
  CARNET_LABEL,
  CARNET_PATH,
  CARNET_SECTIONS,
  GRADE_PURPOSE,
  chipAriaLabel,
  coinExplain,
  gradeProgress,
  gradeTitleParts,
  nextGradeLine,
  nextGradeShort,
  type CarnetSectionId,
} from "@/lib/keysCarnet";
import { SeasonCircles } from "./CoinCarnet";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { startBecause, startCardVisible } from "@/lib/keysLaunch";

/** Bord bas déchiré d'une page de carnet. */
export const TORN_BOTTOM =
  "polygon(0 0, 100% 0, 100% 96%, 93% 99%, 86% 96.8%, 78% 99.4%, 70% 97.2%, 61% 99.3%, 53% 96.9%, 45% 99.1%, 37% 97.2%, 28% 99.4%, 20% 97.3%, 11% 99.2%, 4% 97%, 0 98.6%)";

const PAPER = "#FBF6EC";
const GOLD = "#B8892F";
const BROWN = "#8A5D3B";

function useCarnet() {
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

export function KeysCarnetBand() {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const pct = gradeProgress(grade);
  const short = nextGradeShort(grade);
  return (
    <Link
      to={CARNET_PATH}
      data-testid="keys-carnet-band"
      onClick={() => trackEvent("keys_band_clicked", { metadata: { level } })}
      className="flex items-center gap-3.5 px-4 pb-6 pt-4 text-foreground no-underline shadow-[0_6px_14px_rgba(90,60,30,0.08)]"
      style={{ background: PAPER, clipPath: TORN_BOTTOM }}
    >
      <img src={emblemSrc(level, 96)} alt="" width={70} height={70} className="h-[70px] w-[70px] shrink-0 -rotate-[8deg] object-contain" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em]" style={{ color: BROWN }}>Mon carnet</span>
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
  );
}

function sortedQuests(list: MemberQuest[]): MemberQuest[] {
  return [...list].sort((a, b) => a.rank - b.rank);
}

export function KeysWeekIdea({ role }: { role: "owner" | "sitter" }) {
  const { enabled } = useCarnet();
  const { quests } = useMyQuests();
  if (!enabled || !quests || !hasQuests(quests)) return null;
  const list = sortedQuests(quests.quests);
  const open = list.filter((q) => q.status === "open" && questHref(q));
  const idea = open[0];
  if (!idea) return null;
  const href = questHref(idea)!;
  const others = open.length - 1;
  return (
    <section aria-labelledby="idee-semaine-titre" data-testid="keys-week-idea" className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-card p-4">
      <div className="flex items-baseline justify-between">
        <h2 id="idee-semaine-titre" className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: BROWN }}>
          Votre idée de la semaine
        </h2>
        <span className="font-heading text-base italic" style={{ color: BROWN }}>+{idea.points}</span>
      </div>
      <p className="font-heading text-[19px] font-semibold leading-snug text-foreground">{idea.title}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={href}
          onClick={() => trackEvent("keys_quest_clicked", { source: "/dashboard", metadata: { code: idea.code, rank: idea.rank, role } })}
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-[18px] text-[14.5px] font-semibold text-primary-foreground hover:bg-primary/90"
          data-testid="keys-week-idea-cta"
        >
          {idea.cta_label}
        </Link>
        {others > 0 && (
          <Link to={`${CARNET_PATH}#semaine`} className="inline-flex min-h-11 items-center text-[13.5px] font-semibold text-primary">
            {others > 1 ? `${others} autres idées` : "Une autre idée"}
          </Link>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page Mon carnet                                                     */
/* ------------------------------------------------------------------ */

export function CarnetHero() {
  const { enabled, grade, user } = useCarnet();
  // Lot CLE7 : 7 jours après l'accueil, la raison du grade de départ.
  // Tous les hooks avant le premier retour (erreur React 310 du 10/12).
  const { data: welcome } = useKeysWelcome();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const { name, place } = gradeTitleParts(level, grade.commune);
  const next = nextGrade(grade);
  const pct = gradeProgress(grade);
  const first = formatFirstName(user?.firstName ?? "");
  const because = welcome && startCardVisible(welcome) ? startBecause(welcome) : null;
  return (
    <section
      aria-labelledby="carnet-titre"
      data-testid="carnet-hero"
      className="flex flex-col items-center gap-1.5 px-[22px] pb-10 pt-5 text-center shadow-[0_8px_18px_rgba(90,60,30,0.10)]"
      style={{ background: PAPER, clipPath: TORN_BOTTOM }}
    >
      <img src={emblemSrc(level, 320)} alt={`Clé du grade ${name}, ${gradeDef(level).key}`} width={168} height={168} className="h-[168px] w-[168px] -rotate-[7deg] object-contain" />
      {first && <p className="mt-1 font-heading text-lg italic" style={{ color: BROWN }}>{first},</p>}
      <h1 id="carnet-titre" className="font-heading text-[38px] font-semibold leading-[1.05] text-foreground">
        {name}
        {place && <><br /><span className="text-[26px] italic text-[#524E47]">{place}</span></>}
      </h1>
      {because && <p className="text-[15px] leading-snug text-foreground" data-testid="carnet-start-line">{because}</p>}
      {next && (
        <div className="mt-3.5 flex w-full items-center gap-2.5">
          <span className="text-[13px] font-semibold" style={{ color: BROWN }}>{grade.points.toLocaleString("fr-FR")}</span>
          <span
            role="progressbar"
            aria-valuemin={next.from}
            aria-valuemax={next.to}
            aria-valuenow={Math.min(grade.points, next.to)}
            aria-label={`Progression vers ${gradeDef(next.level).name}`}
            className="h-2 flex-1 overflow-hidden rounded-full bg-[#E8DCC8]"
          >
            <span className="block h-full" style={{ width: `${Math.max(4, pct)}%`, background: GOLD }} />
          </span>
          <img src={emblemSrc(next.level, 96)} alt="" width={34} height={34} className="h-[34px] w-[34px] object-contain opacity-80 grayscale-[0.6]" />
        </div>
      )}
      <p className="text-[14px] leading-snug text-[#524E47]" data-testid="carnet-next-line">{nextGradeLine(grade)}</p>
      <p className="mt-2.5 rounded-xl bg-[#F3EADC] px-3.5 py-2.5 text-left text-[13.5px] leading-snug text-[#3D3A33]">{GRADE_PURPOSE}</p>
    </section>
  );
}

export function CarnetNav({ present }: { present: CarnetSectionId[] }) {
  const items = CARNET_SECTIONS.filter((s) => present.includes(s.id));
  if (items.length < 2) return null;
  return (
    <nav aria-label="Sections du carnet" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 pt-3.5" data-testid="carnet-nav">
      {items.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="inline-flex min-h-11 flex-none items-center rounded-full border border-[#D9C7B0] bg-[#FBF6EC] px-3.5 text-[13.5px] font-semibold text-foreground no-underline hover:bg-[#F3EADC]"
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}

/** Section du carnet : papier, coins alternés, titre en Playfair. */
export function CarnetSection({
  id,
  title,
  sub,
  flip = false,
  children,
  testId,
}: {
  id: string;
  title: string;
  sub?: string | null;
  flip?: boolean;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      data-testid={testId}
      className={`scroll-mt-20 flex flex-col gap-3 bg-[#FBF6EC] px-[18px] py-5 ${flip ? "rounded-[24px_6px_24px_6px]" : "rounded-[6px_24px_6px_24px]"}`}
    >
      <div>
        <h2 id={`${id}-titre`} className="font-heading text-[26px] font-semibold leading-tight text-foreground">{title}</h2>
        {sub && <p className="mt-0.5 text-[14px] text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

function QuestLine({ quest }: { quest: MemberQuest }) {
  const done = quest.status === "done";
  const href = done ? null : questHref(quest);
  const box = done ? (
    <span aria-hidden="true" className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md bg-primary">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FAF8F5" strokeWidth="3" strokeLinecap="round"><path d="M5 12l5 5 9-10" /></svg>
    </span>
  ) : (
    <span aria-hidden="true" className="h-[22px] w-[22px] shrink-0 rounded-md border-[1.8px] border-[#C9B394]" />
  );
  const text = (
    <span className={`flex-1 text-[15px] leading-snug ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
      {quest.title}
      {done && <span className="sr-only"> : faite</span>}
    </span>
  );
  const pts = <span className="font-heading text-base italic" style={{ color: BROWN }}>+{quest.points}</span>;
  return (
    <li className="border-b border-dashed border-[#DCCDB6]" data-testid={`carnet-quest-${quest.code}`} data-status={quest.status}>
      {href ? (
        <Link
          to={href}
          onClick={() => trackEvent("keys_quest_clicked", { source: CARNET_PATH, metadata: { code: quest.code, rank: quest.rank } })}
          className="flex min-h-11 items-center gap-3 py-1.5 text-foreground no-underline"
        >
          {box}{text}{pts}
        </Link>
      ) : (
        <div className="flex min-h-11 items-center gap-3 py-1.5">{box}{text}{pts}</div>
      )}
    </li>
  );
}

/** « Cette semaine » : quêtes en liste à cocher, puis le coin en une phrase claire. */
export function WeekSection() {
  const { quests } = useMyQuests();
  const coin = useMyCoin();
  const list = quests && hasQuests(quests) ? sortedQuests(quests.quests) : [];
  if (list.length === 0 && !coin) return null;
  return (
    <CarnetSection id="semaine" title="Cette semaine" sub={list.length > 0 ? `${list.length} idée${list.length > 1 ? "s" : ""}, choisies près de chez vous` : null} flip testId="carnet-week">
      {list.length > 0 && <ul className="m-0 list-none p-0">{list.map((q) => <QuestLine key={q.id} quest={q} />)}</ul>}
      {coin && (
        <div className="mt-2 flex flex-col gap-2 rounded-[14px] bg-[#F3EADC] p-3.5" data-testid="carnet-coin">
          <p className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: BROWN }}>
            Le coin de {coin.city}
          </p>
          <SeasonCircles target={coin.season_target} done={coin.season_done} size={28} />
          <p className="text-[14px] leading-snug text-[#3D3A33]">{coinExplain(coin)}</p>
          <Link to={`/guides/${coin.guide_slug}`} className="inline-flex min-h-11 items-center self-start text-[13.5px] font-semibold text-primary">
            Voir le coin de {coin.city}
          </Link>
        </div>
      )}
    </CarnetSection>
  );
}

export function CarnetBareme() {
  return (
    <section aria-labelledby="bareme-titre" className="flex flex-col gap-2 px-1.5" data-testid="carnet-bareme">
      <h2 id="bareme-titre" className="text-[12.5px] font-bold uppercase tracking-[0.1em]" style={{ color: BROWN }}>Ce qui rapporte</h2>
      <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-[14.5px]">
        {CARNET_BAREME.map((b) => (
          <div key={b.label} className="contents">
            <dt className="text-foreground">{b.label}</dt>
            <dd className="m-0 font-heading italic" style={{ color: BROWN }}>+{b.points}</dd>
          </div>
        ))}
      </dl>
      <Link to={GRADES_PAGE_PATH} className="inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary">
        Les six grades
      </Link>
    </section>
  );
}
