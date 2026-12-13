/**
 * Lot CLE10 (12/12/2026, maquette « Proposition v4 du 12/12 » du canevas CLE7,
 * « oui ça me plaît, go » de Jérémie) : le centre de récompenses.
 *
 * La valeur d'abord (ce que les membres voient à côté du prénom), un seul
 * objectif (le prochain grade, critère par critère), le trousseau des six clés
 * avec leurs points, le barème complet, puis l'album.
 *
 * Tous les hooks d'un composant sont appelés avant son premier retour (erreur
 * React 310 du 10/12).
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { useMyQuests } from "@/hooks/useKeysGrades";
import { useMyCoin } from "@/hooks/useKeysCoin";
import { useRewardsSettings, type RewardCard } from "@/hooks/useKeysRewards";
import { trackEvent } from "@/lib/analytics";
import { emblemSrc, gradeDef, gradeTitle, GRADES_PAGE_PATH } from "@/lib/keysGrades";
import { hasQuests, questHref, questWhy, type MemberQuest } from "@/lib/keysQuests";
import { formatFirstName } from "@/lib/formatFirstName";
import { avatarImageUrl } from "@/lib/storageImage";
import { cardImage } from "@/lib/keysMenagerie";
import { startBecause, startCardVisible } from "@/lib/keysLaunch";
import {
  BAREME_FAMILIES,
  CARNET_LABEL,
  CARNET_PATH,
  GRADE_RULE,
  PROFILE_PREVIEW_CAPTION,
  PROFILE_PREVIEW_NOTE,
  REWARDS_INTRO,
  TROUSSEAU_SUB,
  WEEK_SUB,
  coinBonusLine,
  coinChallengeTitle,
  gradeCriteria,
  gradeTitleParts,
  gradeTrack,
  nextGradeLine,
  HOW_IT_WORKS,
} from "@/lib/keysCarnet";
import { BROWN, GOLD, sortedQuests, useCarnet } from "./Carnet";
import { gradeConditions, type GradeCondition } from "@/lib/keysGrades";
import { SeasonCircles } from "./CoinCarnet";

const fmt = (n: number) => n.toLocaleString("fr-FR");

/** Grain léger des grands aplats (charte : il se sent sans se voir). */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

/** Filet dessiné à la main entre deux blocs. */
export function HandRule() {
  return (
    <svg aria-hidden="true" width="100%" height="8" viewBox="0 0 400 8" preserveAspectRatio="none" className="block">
      <path d="M2 5 C 60 2, 120 7, 190 4 S 330 2, 398 5" stroke="#CDB99C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SectionTitle({ id, title, sub }: { id: string; title: string; sub?: string }) {
  return (
    <header>
      <h2 id={id} className="font-heading text-[25px] font-semibold leading-[1.1] text-foreground lg:text-[32px]">{title}</h2>
      {sub && <p className="mt-1.5 max-w-[620px] text-[14.5px] leading-relaxed text-[#524E47] lg:text-base">{sub}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* En-tête                                                             */
/* ------------------------------------------------------------------ */

export function RewardsHeader() {
  return (
    <header className="flex flex-col gap-3" data-testid="rewards-header">
      <h1 className="font-heading text-[32px] font-semibold leading-[1.1] text-foreground lg:text-[44px]">{CARNET_LABEL}</h1>
      <p className="max-w-[680px] text-[15.5px] leading-relaxed text-[#3D3A33] lg:text-[17px]" data-testid="rewards-intro">{REWARDS_INTRO}</p>
      {/* Lot CLE10b : comment gagner des points, à quoi sert le grade, en trois repères. */}
      <ol className="mt-2 grid list-none gap-x-8 gap-y-4 p-0 md:grid-cols-3" data-testid="rewards-how">
        {HOW_IT_WORKS.map((h, i) => (
          <li key={h.key} className="flex flex-col gap-1 border-t-[1.5px] pt-3" style={{ borderColor: GOLD }}>
            <span className="font-heading text-[13px] font-semibold" style={{ color: BROWN }}>{i + 1}</span>
            <h2 className="font-heading text-[18px] font-semibold text-foreground">{h.title}</h2>
            <p className="text-[14px] leading-relaxed text-[#3D3A33]">{h.text}</p>
            <a
              href={h.href}
              onClick={() => { const el = document.getElementById(h.href.slice(1)); if (el instanceof HTMLDetailsElement) el.open = true; }}
              className="inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary underline-offset-4 hover:underline">{h.link}</a>
          </li>
        ))}
      </ol>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Votre grade : la valeur et le prochain objectif                  */
/* ------------------------------------------------------------------ */

export function GradeHero({ cards, menagerieLine }: { cards: RewardCard[]; menagerieLine: string | null }) {
  const { enabled, grade, user } = useCarnet();
  const settings = useRewardsSettings();
  // Lot CLE7 : 7 jours après l'accueil, la raison du grade de départ.
  const { data: welcome } = useKeysWelcome();
  if (!enabled || !grade || !user) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const { name, place } = gradeTitleParts(level, grade.commune);
  const first = formatFirstName(user.firstName);
  const criteria = gradeCriteria(grade);
  const because = welcome && startCardVisible(welcome) ? startBecause(welcome) : null;
  const visibleGrade = level >= 2 && grade.show_grade;
  const chosen = cards.filter((c) => c.earned && c.shown).slice(0, 3);
  const line = settings.showMenagerie ? menagerieLine : null;
  const note = level < 2
    ? "Votre grade s'affichera sur votre profil dès Visage connu."
    : !grade.show_grade ? "Votre grade est masqué sur votre profil. Vous pouvez l'afficher dans vos réglages." : PROFILE_PREVIEW_NOTE;
  return (
    <section
      id="grade"
      aria-labelledby="grade-objectif"
      className="relative scroll-mt-24 overflow-hidden rounded-[22px] text-[#FAF8F5] lg:rounded-[28px]"
      style={{ background: "linear-gradient(140deg, #1E4635 0%, #2C6D50 100%)" }}
      data-testid="grade-card"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: GRAIN }} />
      <div className="relative grid items-center gap-7 px-5 py-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:px-11 lg:py-10">
        <div className="flex min-w-0 flex-col gap-[18px]">
          <div className="flex items-center gap-4">
            <img
              src={emblemSrc(level, 320)}
              alt={`Votre clé : ${name}, ${gradeDef(level).key}`}
              width={96}
              height={96}
              className="h-[78px] w-[78px] shrink-0 -rotate-[8deg] object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)] lg:h-24 lg:w-24"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13px] text-[#FAF8F5]/75">{first ? `${first}, votre grade` : "Votre grade"}</span>
              <span className="font-heading text-[26px] font-semibold leading-[1.05] lg:text-[32px]" data-testid="grade-card-title">
                {name}{place && <> <span className="font-normal italic text-[#FAF8F5]/85">{place}</span></>}
              </span>
              <span className="text-[13px] text-[#FAF8F5]/75" data-testid="grade-card-rank">{fmt(grade.points)} points</span>
            </div>
          </div>
          <p id="grade-objectif" className="font-heading text-[21px] italic leading-snug lg:text-[26px]" data-testid="carnet-next-line">
            {nextGradeLine(grade)}
          </p>
          {because && <p className="text-[14.5px] text-[#FAF8F5]/85" data-testid="carnet-start-line">{because}</p>}
          {criteria.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-[18px] p-0" data-testid="grade-criteria">
              {criteria.map((c) => (
                <li key={c.key} className="flex flex-col gap-2">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold">{c.label}</span>
                    <span className="font-heading text-xl font-semibold">
                      {fmt(c.current)}<span className="text-[15px] font-normal text-[#FAF8F5]/60"> / {fmt(c.target)}</span>
                    </span>
                  </span>
                  <span
                    role="progressbar"
                    aria-label={c.label}
                    aria-valuemin={0}
                    aria-valuemax={c.target}
                    aria-valuenow={c.current}
                    className="h-2 overflow-hidden rounded-full bg-[#FAF8F5]/15"
                  >
                    <span className="block h-full rounded-full bg-[#E3C27A]" style={{ width: `${Math.max(4, Math.round((c.current / c.target) * 100))}%` }} />
                  </span>
                  <span className="text-[13px] text-[#FAF8F5]/70">{c.rest}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <figure className="m-0 flex min-w-0 flex-col gap-2.5" data-testid="profile-preview">
          <figcaption className="text-[13px] text-[#FAF8F5]/75">{PROFILE_PREVIEW_CAPTION}</figcaption>
          <div className="flex -rotate-1 flex-col gap-3 rounded-2xl bg-[#FAF8F5] p-4 text-foreground shadow-[0_14px_30px_rgba(0,0,0,0.25)]">
            <div className="flex items-center gap-3.5">
              <span className="relative h-[54px] w-[54px] shrink-0">
                {user.avatarUrl ? (
                  <img src={avatarImageUrl(user.avatarUrl, 108)} alt="" width={54} height={54} className="h-[54px] w-[54px] rounded-full object-cover" />
                ) : (
                  <span className="inline-flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#C9B394] text-[21px] font-semibold text-white">
                    {(first || "V").charAt(0)}
                  </span>
                )}
                {visibleGrade && <img src={emblemSrc(level, 48)} alt="" width={30} height={30} className="absolute -bottom-1.5 -right-2 h-[30px] w-[30px] object-contain" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <strong className="text-base font-semibold">{first || "Vous"}</strong>
                {visibleGrade && (
                  <span className="font-heading text-[14.5px] italic" style={{ color: BROWN }} data-testid="profile-preview-grade">{gradeTitle(level, grade.commune)}</span>
                )}
                {line && <span className="text-[12.5px] text-muted-foreground">{line}</span>}
              </span>
            </div>
            {chosen.length > 0 && (
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Cartes choisies">
                {chosen.map((c) => (
                  <li key={c.code} className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EADC] py-0.5 pl-1 pr-2.5 text-[12.5px]">
                    <img src={cardImage(c.code)} alt="" width={22} height={22} className="h-[22px] w-[22px] object-contain" />
                    {c.titre}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-[13px] leading-relaxed text-[#FAF8F5]/75">{note}</p>
          <div className="flex flex-wrap gap-x-5">
            <a href="#cartes" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[#FAF8F5] underline decoration-[#FAF8F5]/40 underline-offset-4">Choisir mes trois cartes</a>
            <Link to={`/gardiens/${user.id}`} className="inline-flex min-h-11 items-center text-[14px] font-semibold text-[#FAF8F5] underline decoration-[#FAF8F5]/40 underline-offset-4">Voir mon profil public</Link>
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Le trousseau : six clés, leurs points, leur condition            */
/* ------------------------------------------------------------------ */

const DROPS = [26, 44, 56, 56, 44, 26];

/** « 6 gestes confirmés », « 4 semaines actives », « 2 gardes notées », « 3 familles ». */
function conditionShort(c: GradeCondition): string {
  const n = c.target;
  if (c.key === "facts") return `${n} ${n > 1 ? "gestes confirmés" : "geste confirmé"}`;
  if (c.key === "weeks") return `${n} semaines actives`;
  if (c.key === "gardes") return `dont ${n} ${n > 1 ? "gardes notées" : "garde notée"}`;
  return `${n} familles de gestes`;
}

export function Trousseau() {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const track = gradeTrack();
  return (
    <section id="trousseau" aria-labelledby="trousseau-h" className="scroll-mt-24 flex flex-col gap-3.5" data-testid="trousseau">
      <SectionTitle id="trousseau-h" title="Le trousseau" sub={TROUSSEAU_SUB} />
      <div className="relative -mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        <div className="relative min-w-[680px] lg:min-w-0">
          <svg aria-hidden="true" viewBox="0 0 1000 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full">
            <path d="M10 6 Q 500 52 990 6" stroke="#B79B76" strokeWidth="1.8" fill="none" />
          </svg>
          <ol aria-label={`Les six grades, vous êtes au grade ${level} sur 6`} className="relative m-0 grid list-none grid-cols-6 p-0" data-testid="grade-ladder">
            {track.map((t, i) => {
              const reached = t.level <= level;
              const current = t.level === level;
              return (
                <li key={t.level} aria-current={current ? "step" : undefined} className="flex flex-col items-center gap-1.5 text-center">
                  <span aria-hidden="true" className="w-[1.5px] bg-[#B79B76]" style={{ height: DROPS[i] }} />
                  <span className="relative inline-flex">
                    <img
                      src={emblemSrc(t.level, 320)}
                      alt=""
                      width={92}
                      height={92}
                      className={`h-[72px] w-[72px] object-contain lg:h-[92px] lg:w-[92px] ${reached ? "" : "opacity-45 grayscale"} ${current ? "scale-110" : ""}`}
                    />
                    {current && (
                      <span className="absolute -right-4 -top-1.5 rounded-full bg-foreground px-2.5 py-0.5 text-[11.5px] font-bold text-background">Vous</span>
                    )}
                  </span>
                  <strong className={`text-[13.5px] leading-tight lg:text-[15px] ${reached ? "text-foreground" : "text-[#524E47]"}`}>{t.name}</strong>
                  <span className="font-heading text-[17px] font-semibold lg:text-[19px]" style={{ color: reached ? BROWN : "#8C857A" }}>
                    {fmt(t.points)} {t.points > 1 ? "pts" : "pt"}
                  </span>
                  {/* Lot CLE11 : conditions obligatoires de chaque clé, cochées quand elles sont remplies. */}
                  {t.rule ? (
                    <ul className="m-0 list-none space-y-0.5 p-0 text-[12px] leading-snug lg:text-[12.5px]" data-testid={`trousseau-conditions-${t.level}`}>
                      {gradeConditions(grade, t.rule).map((c) => (
                        <li key={c.key} className={c.done ? "text-primary" : "text-muted-foreground"}>
                          <span aria-hidden="true">{c.done ? "✓ " : "· "}</span>
                          {conditionShort(c)}
                          <span className="sr-only">{c.done ? " : fait" : ` : ${c.current} sur ${c.target}`}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="min-h-[18px] px-1 text-[12px] leading-snug text-muted-foreground lg:text-[12.5px]">{t.extra}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className="max-w-[820px] text-[14px] leading-relaxed text-[#524E47]">
        {GRADE_RULE}{" "}
        <Link to={GRADES_PAGE_PATH} className="font-semibold text-primary underline-offset-4 hover:underline">Tout savoir sur les grades</Link>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Ce qui rapporte des points                                       */
/* ------------------------------------------------------------------ */

export function BaremeList() {
  return (
    <div className="gap-11 lg:columns-3" data-testid="carnet-bareme">
      {BAREME_FAMILIES.map((f) => (
        <div key={f.title} className="mb-[22px] break-inside-avoid">
          <h3 className="mb-1 text-[12.5px] font-bold uppercase tracking-[0.12em] text-primary">{f.title}</h3>
          <ul className="m-0 list-none p-0">
            {f.rows.map((r) => (
              <li key={r.code} className="flex items-baseline gap-2 py-1.5">
                <span className="text-[15px] leading-snug text-foreground">
                  {r.label}
                  {r.cap && <span className="block text-[12.5px] text-muted-foreground">{r.cap}</span>}
                </span>
                <span aria-hidden="true" className="min-w-4 flex-1 -translate-y-1 border-b-[1.5px] border-dotted border-[#D6C5AC]" />
                <strong className="font-heading text-lg font-semibold" style={{ color: BROWN }}>+{r.points}</strong>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function QuestLine({ quest }: { quest: MemberQuest }) {
  const done = quest.status === "done";
  const href = done ? null : questHref(quest);
  const why = questWhy(quest);
  return (
    <li className="grid grid-cols-1 gap-x-5 gap-y-2.5 border-b border-[#EADFCD] py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" data-testid={`carnet-quest-${quest.code}`} data-status={quest.status}>
      <div className="min-w-0">
        <p className={`text-[15.5px] font-semibold leading-snug ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
          {quest.title}
          {done && <span className="sr-only"> : faite</span>}
        </p>
        {why && !done && <p className="mt-0.5 text-[13.5px] leading-snug text-[#524E47]">{why}</p>}
      </div>
      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1.5">
      <strong className="whitespace-nowrap font-heading text-[17px] font-semibold" style={{ color: BROWN }}>+{quest.points} points</strong>
      {href ? (
        <Link
          to={href}
          onClick={() => trackEvent("keys_quest_clicked", { source: CARNET_PATH, metadata: { code: quest.code, rank: quest.rank } })}
          className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-primary px-4 text-[14px] font-semibold text-primary no-underline hover:bg-primary/5"
        >
          {quest.cta_label}
        </Link>
      ) : (
        <span className="inline-flex min-h-11 items-center text-[14px] font-semibold text-primary">C'est fait</span>
      )}
      </div>
    </li>
  );
}

/** Les idées de la semaine et le bonus du coin, côte à côte. */
export function WeekAndBonus() {
  const { quests } = useMyQuests();
  const coin = useMyCoin();
  const list = quests && hasQuests(quests) ? sortedQuests(quests.quests) : [];
  if (list.length === 0 && !coin) return null;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-8">
      {list.length > 0 && (
        <section id="semaine" aria-labelledby="semaine-h" className="scroll-mt-24 flex flex-col gap-1" data-testid="carnet-week">
          <h3 id="semaine-h" className="font-heading text-[21px] font-semibold text-foreground">
            {list.length > 1 ? `${list.length} gestes proposés cette semaine` : "Un geste proposé cette semaine"}
          </h3>
          <p className="mb-1 text-[14px] text-[#524E47]">{WEEK_SUB}</p>
          <ul className="m-0 list-none p-0">{list.map((q) => <QuestLine key={q.id} quest={q} />)}</ul>
        </section>
      )}
      {coin && (
        <section id="coin" aria-labelledby="coin-h" className="relative scroll-mt-24 flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-[#F1E6D4] p-[22px]" data-testid="carnet-coin">
          <img src={cardImage("trois_clochers")} alt="" width={120} height={120} loading="lazy" className="pointer-events-none absolute -bottom-2.5 -right-3.5 w-[120px] opacity-50" />
          <h3 id="coin-h" className="relative font-heading text-[21px] font-semibold text-foreground">{coinChallengeTitle(coin)}</h3>
          <p className="relative max-w-[320px] text-[14.5px] leading-relaxed text-[#3D3A33]">{coinBonusLine(coin)}</p>
          <div className="relative flex flex-wrap items-center gap-2">
            <SeasonCircles target={coin.season_target} done={coin.season_done} size={24} />
            <span className="text-[13.5px] font-semibold text-foreground">{coin.season_done} {coin.season_done > 1 ? "gestes faits" : "geste fait"} sur {coin.season_target}</span>
          </div>
          <Link to={`/guides/${coin.guide_slug}`} className="relative inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
            Voir ce qui se passe autour de {coin.city}
          </Link>
        </section>
      )}
    </div>
  );
}

/** Cette semaine : les gestes proposés et le défi collectif. */
export function WeekSection() {
  return (
    <section id="gagner" aria-labelledby="gagner-h" className="scroll-mt-24 flex flex-col gap-[18px]" data-testid="rewards-week">
      <SectionTitle id="gagner-h" title="Cette semaine" />
      <WeekAndBonus />
    </section>
  );
}

/** Le guide des points : le barème complet, replié (retour du 12/12 : « un espace de manuel »). */
export function PointsGuide() {
  return (
    <details id="guide-points" className="group scroll-mt-24 rounded-[18px] border border-[#EADFCD] bg-[#FFFDF9]" data-testid="rewards-points">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 lg:px-7">
        <span className="flex flex-col">
          <span className="font-heading text-[20px] font-semibold text-foreground">Le guide des points</span>
          <span className="text-[13.5px] text-[#524E47]">Ce que rapporte chaque geste, et ses limites.</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-primary transition-transform group-open:rotate-180">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="px-5 pb-4 pt-2 lg:px-7">
        <BaremeList />
      </div>
    </details>
  );
}

export { SectionTitle, GOLD };
