/**
 * Lot CLE9 (10/12/2026, maquette « Proposition v2 du 10/12 : Mes récompenses,
 * en trois temps » du canevas CLE7, « ok go » de Jérémie) : la page
 * /recompenses dit d'abord à quoi elle sert, puis se lit en trois temps.
 *
 * 1. Mon grade : la clé, l'échelle des six grades, et l'aperçu de ce que
 *    voient les membres (le grade est un repère de confiance).
 * 2. Gagner des points : le barème, les idées de la semaine, le coin.
 * 3. Ma collection : ménagerie, carte de France, cartes (dans Recompenses.tsx).
 *
 * Tous les hooks d'un composant sont appelés avant son premier retour (erreur
 * React 310 du 10/12).
 */
import { Link } from "react-router-dom";
import { Footprints, Handshake, Home, Megaphone, MessageSquare } from "lucide-react";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { useMyQuests } from "@/hooks/useKeysGrades";
import { useMyCoin } from "@/hooks/useKeysCoin";
import { useRewardsSettings, type RewardCard } from "@/hooks/useKeysRewards";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc, gradeDef, gradeTitle, GRADES, GRADES_PAGE_PATH, nextGrade, type MyGrade } from "@/lib/keysGrades";
import { hasQuests, questHref, type MemberQuest } from "@/lib/keysQuests";
import { formatFirstName } from "@/lib/formatFirstName";
import { avatarImageUrl } from "@/lib/storageImage";
import { startBecause, startCardVisible } from "@/lib/keysLaunch";
import {
  CARNET_BAREME,
  CARNET_LABEL,
  CARNET_PATH,
  GRADE_RULE,
  PROFILE_PREVIEW_NOTE,
  REWARDS_INTRO,
  REWARDS_INTRO_FUN,
  REWARDS_STEPS,
  coinExplain,
  gradeProgress,
  gradeRankLine,
  gradeTitleParts,
  nextGradeLine,
  type RewardsStepId,
} from "@/lib/keysCarnet";
import { BROWN, CarnetSection, GOLD, sortedQuests, useCarnet } from "./Carnet";
import { SeasonCircles } from "./CoinCarnet";

const CARD = "rounded-[20px] border border-[#EADFCD] bg-[#FFFDF9] p-5 lg:p-7";
const fmt = (n: number) => n.toLocaleString("fr-FR");

/* ------------------------------------------------------------------ */
/* En-tête et trois temps                                              */
/* ------------------------------------------------------------------ */

export function RewardsHeader() {
  return (
    <header className="flex flex-col gap-4" data-testid="rewards-header">
      <p className="hidden text-[12px] font-bold uppercase tracking-[0.14em] lg:block" style={{ color: BROWN }}>Mon espace</p>
      <h1 className="font-heading text-[34px] font-semibold leading-none text-foreground lg:text-[46px]">{CARNET_LABEL}</h1>
      <p className="max-w-[760px] text-[15.5px] leading-relaxed text-[#3D3A33] lg:text-[17px]" data-testid="rewards-intro">{REWARDS_INTRO}</p>
      <p className="max-w-[760px] text-[14.5px] leading-relaxed text-muted-foreground lg:text-[15.5px]">{REWARDS_INTRO_FUN}</p>
      <nav aria-label="Les trois temps de la page" className="-mx-4 mt-1 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:px-0" data-testid="rewards-tabs">
        {REWARDS_STEPS.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="inline-flex min-h-11 flex-none items-center rounded-full border border-[#EADFCD] bg-[#FFFDF9] px-3.5 text-[13.5px] font-semibold lg:text-[14px] text-foreground no-underline hover:bg-[#F3EADC] lg:px-5"
          >
            {i + 1} · {s.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export function RewardsStep({ id, children }: { id: RewardsStepId; children: React.ReactNode }) {
  const n = REWARDS_STEPS.findIndex((s) => s.id === id);
  const step = REWARDS_STEPS[n];
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 flex flex-col gap-4 lg:gap-[22px]" data-testid={`rewards-step-${id}`}>
      <header className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[1.5px] font-heading text-base font-semibold lg:h-[38px] lg:w-[38px] lg:text-lg"
          style={{ borderColor: GOLD, color: BROWN }}
        >
          {n + 1}
        </span>
        <span className="flex flex-col gap-0.5">
          <h2 id={`${id}-h`} className="font-heading text-[24px] font-semibold leading-tight text-foreground lg:text-[30px]">{step.label}</h2>
          <span className="text-[14px] text-muted-foreground lg:text-[15px]">{step.sub}</span>
        </span>
      </header>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Mon grade                                                        */
/* ------------------------------------------------------------------ */

function GradeLadder({ level }: { level: number }) {
  return (
    <ol aria-label={`Les six grades, vous êtes au grade ${level} sur 6`} className="relative m-0 grid list-none grid-cols-6 p-0" data-testid="grade-ladder">
      <span aria-hidden="true" className="absolute left-[8%] right-[8%] top-[23px] h-0.5 opacity-55 lg:top-10" style={{ background: GOLD }} />
      {GRADES.map((g) => {
        const current = g.level === level;
        const reached = g.level <= level;
        return (
          <li key={g.level} className="relative z-[1] flex flex-col items-center gap-2" aria-current={current ? "step" : undefined}>
            <span
              className={`inline-flex h-[46px] w-[46px] items-center justify-center rounded-full lg:h-20 lg:w-20 ${current ? "bg-[#F6EAD2]" : "bg-[#FBF6EC]"}`}
              style={current ? { boxShadow: `0 0 0 2px ${GOLD}` } : undefined}
            >
              <img
                src={emblemSrc(g.level, 96)}
                alt=""
                width={64}
                height={64}
                className={`h-[30px] w-[30px] object-contain lg:h-16 lg:w-16 ${reached ? "" : "opacity-40 grayscale"}`}
              />
            </span>
            <span
              className={`text-center text-[11px] leading-tight lg:text-[12.5px] ${current ? "font-semibold text-foreground" : "hidden text-muted-foreground lg:block"}`}
            >
              {g.name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function GradeCard() {
  const { enabled, grade, user } = useCarnet();
  // Lot CLE7 : 7 jours après l'accueil, la raison du grade de départ.
  const { data: welcome } = useKeysWelcome();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const { name, place } = gradeTitleParts(level, grade.commune);
  const next = nextGrade(grade);
  const pct = gradeProgress(grade);
  const first = formatFirstName(user?.firstName ?? "");
  const because = welcome && startCardVisible(welcome) ? startBecause(welcome) : null;
  return (
    <section aria-label="Mon grade" className={`${CARD} flex min-w-0 flex-col gap-5 lg:gap-[26px]`} data-testid="grade-card">
      <div className="flex items-center gap-3.5 lg:gap-[22px]">
        <img
          src={emblemSrc(level, 320)}
          alt={`Clé du grade ${name}, ${gradeDef(level).key}`}
          width={128}
          height={128}
          className="h-24 w-24 shrink-0 -rotate-6 object-contain lg:h-32 lg:w-32"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-heading text-[15px] italic lg:text-[17px]" style={{ color: BROWN }}>
            {first ? `${first}, vous êtes` : "Vous êtes"}
          </p>
          <p className="font-heading text-[28px] font-semibold leading-[1.05] text-foreground lg:text-[38px]" data-testid="grade-card-title">
            {name}
            {place && <> <span className="font-normal italic text-[#524E47]">{place}</span></>}
          </p>
          <p className="text-[13.5px] text-[#524E47] lg:text-[15px]" data-testid="grade-card-rank">
            {gradeRankLine(level)} · {fmt(grade.points)} points
          </p>
        </div>
      </div>

      {because && <p className="text-[15px] leading-snug text-foreground" data-testid="carnet-start-line">{because}</p>}

      <GradeLadder level={level} />

      {next && (
        <div className="flex flex-col gap-2">
          <span
            role="progressbar"
            aria-valuemin={next.from}
            aria-valuemax={next.to}
            aria-valuenow={Math.min(grade.points, next.to)}
            aria-label={`Progression vers ${gradeDef(next.level).name}`}
            className="h-2 overflow-hidden rounded-full bg-[#E8DCC8]"
          >
            <span className="block h-full" style={{ width: `${Math.max(4, pct)}%`, background: GOLD }} />
          </span>
          <p className="text-[14px] leading-snug text-[#524E47]" data-testid="carnet-next-line">{nextGradeLine(grade)}</p>
        </div>
      )}

      <p className="mt-auto border-t border-dashed border-[#DCCDB6] pt-4 text-[13.5px] leading-relaxed text-[#524E47] lg:text-[14.5px]">
        {GRADE_RULE}{" "}
        <Link to={GRADES_PAGE_PATH} className="font-semibold text-primary underline-offset-4 hover:underline">Voir les six grades</Link>
      </p>
    </section>
  );
}

function previewGradeNote(grade: MyGrade): string | null {
  if ((grade.level || 1) < 2) return "Votre grade s'affichera sur votre profil dès Visage connu.";
  if (!grade.show_grade) return "Votre grade est masqué sur votre profil. Vous pouvez l'afficher dans vos réglages.";
  return null;
}

export function ProfilePreviewCard({ cards, menagerieLine }: { cards: RewardCard[]; menagerieLine: string | null }) {
  const { enabled, grade, user } = useCarnet();
  const settings = useRewardsSettings();
  if (!enabled || !grade || !user) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const visibleGrade = level >= 2 && grade.show_grade;
  const chosen = cards.filter((c) => c.earned && c.shown).slice(0, 3);
  const first = formatFirstName(user.firstName) || "Vous";
  const note = previewGradeNote(grade);
  const line = settings.showMenagerie ? menagerieLine : null;
  return (
    <section aria-labelledby="apercu-profil-titre" className={`${CARD} flex min-w-0 flex-col gap-4 bg-[#F8F1E6]`} data-testid="profile-preview">
      <h3 id="apercu-profil-titre" className="font-heading text-[21px] font-semibold leading-tight text-foreground">Ce que voient les membres</h3>
      <div className="flex flex-col gap-3 rounded-2xl bg-[#FFFDF9] p-[18px] shadow-[0_6px_16px_rgba(90,60,30,0.10)]">
        <div className="flex items-center gap-3.5">
          <span className="relative h-14 w-14 shrink-0">
            {user.avatarUrl ? (
              <img src={avatarImageUrl(user.avatarUrl, 112)} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#C9B394] text-[22px] font-semibold text-white">
                {first.charAt(0)}
              </span>
            )}
            {visibleGrade && (
              <img src={emblemSrc(level, 48)} alt="" width={30} height={30} className="absolute -bottom-1.5 -right-2 h-[30px] w-[30px] object-contain" />
            )}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <strong className="text-[17px] font-semibold text-foreground">{first}</strong>
            {visibleGrade && (
              <span className="font-heading text-[15px] italic" style={{ color: BROWN }} data-testid="profile-preview-grade">
                {gradeTitle(level, grade.commune)}
              </span>
            )}
            {line && <span className="text-[12.5px] text-muted-foreground">{line}</span>}
          </span>
        </div>
        {chosen.length > 0 && (
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Cartes choisies">
            {chosen.map((c) => (
              <li key={c.code} className="rounded-full bg-[#F3EADC] px-2.5 py-1 text-[12.5px] text-foreground">{c.titre}</li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-[14px] leading-relaxed text-[#524E47]">{note ?? PROFILE_PREVIEW_NOTE}</p>
      <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1">
        <a href="#cartes" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
          Choisir mes trois cartes
        </a>
        <Link to={`/gardiens/${user.id}`} className="inline-flex min-h-11 items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
          Voir mon profil public
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Gagner des points                                                */
/* ------------------------------------------------------------------ */

const BAREME_ICONS = { garde: Home, annonce: Megaphone, aide: Handshake, balade: Footprints, avis: MessageSquare } as const;

export function BaremeGrid() {
  return (
    <div data-testid="carnet-bareme">
      {/* Téléphone : une liste dans une carte */}
      <section aria-labelledby="bareme-titre" className={`${CARD} flex flex-col gap-1 lg:hidden`}>
        <h3 id="bareme-titre" className="font-heading text-[21px] font-semibold leading-tight text-foreground">Ce qui rapporte</h3>
        <ul className="m-0 list-none p-0">
          {CARNET_BAREME.map((b) => {
            const Icon = BAREME_ICONS[b.key];
            return (
              <li key={b.key} className="flex min-h-12 items-center gap-3 border-b border-dashed border-[#DCCDB6] last:border-b-0">
                <Icon className="h-5 w-5 shrink-0" style={{ color: BROWN }} strokeWidth={1.7} aria-hidden="true" />
                <span className="flex-1 text-[15px] text-foreground">{b.label}</span>
                <strong className="font-heading text-xl font-semibold" style={{ color: BROWN }}>+{b.points}</strong>
              </li>
            );
          })}
        </ul>
      </section>
      {/* Ordinateur : cinq tuiles */}
      <ul aria-label="Ce qui rapporte des points" className="m-0 hidden list-none grid-cols-5 gap-4 p-0 lg:grid">
        {CARNET_BAREME.map((b) => {
          const Icon = BAREME_ICONS[b.key];
          return (
            <li key={b.key} className="flex flex-col gap-1.5 rounded-[20px] border border-[#EADFCD] bg-[#FFFDF9] p-[18px]">
              <span className="flex items-center justify-between">
                <Icon className="h-5 w-5" style={{ color: BROWN }} strokeWidth={1.7} aria-hidden="true" />
                <strong className="font-heading text-[28px] font-semibold leading-none" style={{ color: BROWN }}>+{b.points}</strong>
              </span>
              <span className="text-[14.5px] leading-snug text-foreground">{b.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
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
  const pts = <strong className="font-heading text-[17px] font-semibold" style={{ color: BROWN }}>+{quest.points}</strong>;
  return (
    <li className="border-b border-dashed border-[#DCCDB6]" data-testid={`carnet-quest-${quest.code}`} data-status={quest.status}>
      {href ? (
        <Link
          to={href}
          onClick={() => trackEvent("keys_quest_clicked", { source: CARNET_PATH, metadata: { code: quest.code, rank: quest.rank } })}
          className="flex min-h-12 items-center gap-3 py-1.5 text-foreground no-underline"
        >
          {box}{text}{pts}
        </Link>
      ) : (
        <div className="flex min-h-12 items-center gap-3 py-1.5">{box}{text}{pts}</div>
      )}
    </li>
  );
}

/** Idées de la semaine : les quêtes en liste à cocher. */
export function IdeasCard() {
  const { quests } = useMyQuests();
  const list = quests && hasQuests(quests) ? sortedQuests(quests.quests) : [];
  if (list.length === 0) return null;
  return (
    <CarnetSection id="semaine" title="Idées de la semaine" sub="nouvelles idées lundi" testId="carnet-week">
      <ul className="-mt-2 m-0 list-none p-0">{list.map((q) => <QuestLine key={q.id} quest={q} />)}</ul>
    </CarnetSection>
  );
}

/** Le coin : un objectif à plusieurs, en une phrase claire. */
export function CoinCard() {
  const coin = useMyCoin();
  if (!coin) return null;
  return (
    <CarnetSection id="coin" title={`Le coin de ${coin.city}`} sub="à plusieurs" tone="sand" testId="carnet-coin">
      <SeasonCircles target={coin.season_target} done={coin.season_done} size={30} />
      <p className="text-[14.5px] leading-relaxed text-[#3D3A33]">{coinExplain(coin)}</p>
      <Link to={`/guides/${coin.guide_slug}`} className="mt-auto inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
        Voir le coin de {coin.city}
      </Link>
    </CarnetSection>
  );
}
