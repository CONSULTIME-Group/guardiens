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
import { useEffect, useState } from "react";
import { startKeysTour } from "@/components/keys/KeysTour";
import { TOUR_RELAUNCH } from "@/lib/keysTour";
import { Link } from "@/lib/router-compat";
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { openGoogleReview } from "@/lib/alma/googleReview";
import { useKeysActions, useMyQuests } from "@/hooks/useKeysGrades";
import { useAdmin } from "@/hooks/useAdmin";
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
  CARNET_LABEL,
  CARNET_PATH,
  GRADE_RULE,
  PROFILE_PREVIEW_CAPTION,
  PROFILE_PREVIEW_NOTE,
  REWARDS_INTRO,
  REWARDS_LINKS,
  COIN_ACTION,
  TEAM_PREVIEW_NOTE,
  mergeBareme,
  type KeysActionRow,
  FIRST_GESTURE_EYEBROW,
  FIRST_GESTURE_MORE,
  FIRST_GESTURE_TITLE,
  FIRST_GRADE_NOTE,
  GOOGLE_LINE,
  GOOGLE_LINE_DONE_KEY,
  SOON,
  firstGesturePaths,
  TROUSSEAU_SUB,
  WEEK_SUB,
  coinBonusLine,
  coinChallengeTitle,
  gradeCriteria,
  gradeTitleParts,
  gradeTrack,
  nextGradeLine,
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
    <header className="flex flex-col gap-2 lg:gap-3" data-testid="rewards-header">
      <h1 className="font-heading text-[28px] font-semibold leading-[1.1] text-foreground lg:text-[44px]">{CARNET_LABEL}</h1>
      <p className="max-w-[680px] text-[15.5px] leading-relaxed text-[#3D3A33] lg:text-[17px]" data-testid="rewards-intro">{REWARDS_INTRO}</p>
      {/* Lot CLE12 : trois liens courts, le grade arrive au premier écran. */}
      <nav aria-label="Dans cette page" className="flex flex-wrap gap-x-5" data-testid="rewards-links">
        {REWARDS_LINKS.map((l) => (
          <a
            key={l.key}
            href={l.href}
            onClick={() => { const el = document.getElementById(l.href.slice(1)); if (el instanceof HTMLDetailsElement) el.open = true; }}
            className="inline-flex min-h-11 items-center text-[14px] font-semibold text-primary underline-offset-4 hover:underline"
          >
            {l.label}
          </a>
        ))}
        {/* Lot LANC1 : la visite d'Alma se relance d'ici. */}
        <button
          type="button"
          onClick={() => startKeysTour()}
          className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-primary underline-offset-4 hover:underline"
          data-testid="rewards-relaunch-tour"
        >
          <img src="/alma.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-full" />
          {TOUR_RELAUNCH}
        </button>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Votre grade : la valeur et le prochain objectif                  */
/* ------------------------------------------------------------------ */

export function GradeHero({ cards, menagerieLine }: { cards: RewardCard[]; menagerieLine: string | null }) {
  const { enabled, grade, user } = useCarnet();
  const { activeRole } = useAuth();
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
  // Lot CLE12 : au grade 1, la colonne de droite montre le premier geste confirmé à portée.
  const firstPaths = level < 2 ? firstGesturePaths(activeRole === "owner" || grade.published ? "owner" : "sitter", !!grade.published) : [];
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
        <div className="flex min-w-0 flex-col gap-[18px]" data-tour="grade">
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
                    aria-valuenow={Math.min(c.current, c.target)}
                    className="h-2 overflow-hidden rounded-full bg-[#FAF8F5]/15"
                  >
                    <span className="block h-full rounded-full bg-[#E3C27A]" style={{ width: `${Math.min(100, Math.max(4, Math.round((c.current / c.target) * 100)))}%` }} />
                  </span>
                  <span className="text-[13px] text-[#FAF8F5]/70">{c.rest}</span>
                </li>
              ))}
            </ul>
          )}
          {level < 2 && (
            <p className="flex items-center gap-3 rounded-[14px] bg-[#FAF8F5]/10 px-3.5 py-3 text-[13.5px] leading-snug text-[#FAF8F5]/90" data-testid="first-grade-note">
              <img src={emblemSrc(2, 48)} alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" />
              {FIRST_GRADE_NOTE}
            </p>
          )}
        </div>

        {level < 2 ? (
          <div className="flex min-w-0 flex-col rounded-[18px] bg-[#FBF6EC] px-[18px] pb-1.5 pt-[18px] text-foreground" data-testid="first-gesture">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em]" style={{ color: BROWN }}>{FIRST_GESTURE_EYEBROW}</p>
            <h3 className="mb-3 mt-1 font-heading text-[20px] font-semibold leading-tight">{FIRST_GESTURE_TITLE}</h3>
            <ul className="m-0 list-none p-0">
              {firstPaths.map((p, i) => (
                <li key={p.key} className="flex items-start gap-3 border-t border-[#EADFCD] py-3.5">
                  <img src={cardImage(p.card)} alt="" width={52} height={52} loading="lazy" className="h-[52px] w-[52px] shrink-0 object-contain" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <strong className="text-[15px] leading-snug">{p.title}</strong>
                    <span className="text-[13.5px] leading-snug text-[#524E47]">{p.text}</span>
                    <Link
                      to={p.href}
                      onClick={() => trackEvent("keys_first_gesture_clicked", { source: CARNET_PATH, metadata: { key: p.key } })}
                      className={`mt-1.5 inline-flex min-h-11 items-center self-start rounded-full border border-primary px-4 text-[14px] font-semibold no-underline ${i === 0 ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-primary hover:bg-primary/5"}`}
                    >
                      {p.cta}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <Link to={FIRST_GESTURE_MORE.href} className="inline-flex min-h-11 items-center border-t border-[#EADFCD] text-[14px] font-semibold text-primary no-underline underline-offset-4 hover:underline">
              {FIRST_GESTURE_MORE.label}
            </Link>
          </div>
        ) : (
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
        )}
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
      {/* Lot CLE12 : au téléphone, les six clés en liste (le défilement en largeur cachait la clé du membre). */}
      <ol aria-label={`Les six grades, vous êtes au grade ${level} sur 6`} className="m-0 list-none p-0 lg:hidden" data-testid="grade-ladder-list">
        {track.map((t) => {
          const reached = t.level <= level;
          const current = t.level === level;
          return (
            <li
              key={t.level}
              aria-current={current ? "step" : undefined}
              className={`flex items-center gap-3.5 py-3 ${current ? "rounded-[14px] bg-[#F6EFE6] px-3.5" : "border-t border-[#EADFCD]"}`}
            >
              <img src={emblemSrc(t.level, 96)} alt="" width={54} height={54} loading="lazy" className={`h-[54px] w-[54px] shrink-0 object-contain ${reached ? "" : "opacity-50 grayscale"}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="flex items-center gap-2">
                  <strong className="text-[15px]">{t.name}</strong>
                  {current && <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[11.5px] font-bold text-background">Vous</span>}
                </span>
                {t.rule
                  ? gradeConditions(grade, t.rule).map((c) => (
                    <span key={c.key} className={`text-[12.5px] leading-snug ${c.done ? "text-primary" : "text-[#524E47]"}`}>
                      {c.done && <span aria-hidden="true">✓ </span>}
                      {conditionShort(c)}
                      <span className="sr-only">{c.done ? " : fait" : ` : ${c.current} sur ${c.target}`}</span>
                    </span>
                  ))
                  : <span className="text-[12.5px] leading-snug text-[#524E47]">{t.extra}</span>}
              </div>
              <strong className="whitespace-nowrap font-heading text-[18px] font-semibold" style={{ color: BROWN }}>
                {fmt(t.points)} {t.points > 1 ? "pts" : "pt"}
              </strong>
            </li>
          );
        })}
      </ol>
      <div className="relative hidden lg:block">
        <div className="relative">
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
        <Link to={GRADES_PAGE_PATH} className="inline-block py-3 font-semibold text-primary underline-offset-4 hover:underline lg:py-0">Tout savoir sur les grades</Link>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Ce qui rapporte des points                                       */
/* ------------------------------------------------------------------ */

export function BaremeList({ actions }: { actions?: ReadonlyArray<KeysActionRow> | null }) {
  return (
    <div className="gap-11 lg:columns-3" data-testid="carnet-bareme">
      {mergeBareme(actions).map((f) => (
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
type WeekCoin = NonNullable<ReturnType<typeof useMyCoin>>;

export function WeekAndBonus({ list, coin, extra }: { list: MemberQuest[]; coin: WeekCoin | null | undefined; extra?: React.ReactNode }) {
  if (list.length === 0 && !coin && !extra) return null;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr] lg:gap-8">
      {list.length > 0 && (
        <section id="semaine" aria-labelledby="semaine-h" className="scroll-mt-24 flex flex-col gap-1" data-testid="carnet-week">
          <h3 id="semaine-h" className="font-heading text-[21px] font-semibold text-foreground">
            {list.length > 1 ? `${list.length} gestes de la semaine` : "Un geste de la semaine"}
          </h3>
          <p className="mb-1 text-[14px] text-[#524E47]">{WEEK_SUB}</p>
          <ul className="m-0 list-none p-0">{list.map((q) => <QuestLine key={q.id} quest={q} />)}</ul>
        </section>
      )}
      {(coin || extra) && (
      <div className="flex flex-col gap-4">
      {coin && (
        <section id="coin" aria-labelledby="coin-h" className="relative scroll-mt-24 flex flex-col gap-2.5 overflow-hidden rounded-[18px] bg-[#F1E6D4] p-[22px]" data-testid="carnet-coin">
          <img src={cardImage("trois_clochers")} alt="" width={120} height={120} loading="lazy" className="pointer-events-none absolute -bottom-2.5 -right-3.5 w-[120px] opacity-50" />
          <h3 id="coin-h" className="relative font-heading text-[21px] font-semibold text-foreground">{coinChallengeTitle(coin)}</h3>
          <p className="relative max-w-[320px] text-[14.5px] leading-relaxed text-[#3D3A33]">{coinBonusLine(coin)}</p>
          <div className="relative flex flex-wrap items-center gap-2">
            <SeasonCircles target={coin.season_target} done={coin.season_done} size={24} />
            <span className="text-[13.5px] font-semibold text-foreground">{coin.season_done} {coin.season_done > 1 ? "gestes faits" : "geste fait"} sur {coin.season_target}</span>
          </div>
          <Link to={COIN_ACTION.href} className="relative inline-flex min-h-11 items-center self-start text-[14px] font-semibold text-primary underline-offset-4 hover:underline">
            {COIN_ACTION.label}
          </Link>
        </section>
      )}
      {extra}
      </div>
      )}
    </div>
  );
}

/**
 * Lot CLE12 : l'avis Google, un geste libre hors du jeu (aucun point, décision
 * du 08/12/2026). La ligne se range après le clic, et le pop-up d'invitation
 * est noté comme fait pour ce membre.
 */
export function GoogleReviewLine({ onDone }: { onDone: () => void }) {
  const { user } = useAuth();
  const click = () => {
    trackEvent("keys_google_review_clicked", { source: CARNET_PATH });
    try { window.localStorage.setItem(GOOGLE_LINE_DONE_KEY, "1"); } catch { /* stockage fermé : la ligne reste */ }
    if (user?.id) {
      const now = new Date().toISOString();
      void supabase
        .from("google_review_prompts" as never)
        .upsert({ user_id: user.id, action: "review", acted_at: now } as never, { onConflict: "user_id" })
        .then(() => undefined, () => undefined);
    }
    openGoogleReview("rewards");
    onDone();
  };
  return (
    <section aria-labelledby="google-line-h" className="flex flex-col gap-2 rounded-[18px] border border-[#EADFCD] bg-[#FFFDF9] px-5 py-[18px]" data-testid="google-line">
      <p className="flex items-center justify-between gap-2.5">
        <strong id="google-line-h" className="font-heading text-[19px] font-semibold text-foreground">{GOOGLE_LINE.title}</strong>
        <span className="shrink-0 rounded-full bg-[#F1E6D4] px-2.5 py-0.5 text-[12px] font-semibold" style={{ color: BROWN }}>{GOOGLE_LINE.tag}</span>
      </p>
      <p className="text-[14.5px] leading-relaxed text-[#3D3A33]">{GOOGLE_LINE.text}</p>
      <button
        type="button"
        onClick={click}
        className="inline-flex min-h-11 items-center self-start rounded-full border border-primary px-[18px] text-[14px] font-semibold text-primary hover:bg-primary/5"
        data-testid="google-line-cta"
      >
        {GOOGLE_LINE.cta}
      </button>
    </section>
  );
}

/** Cette semaine : les gestes proposés, le défi collectif, l'avis Google. Rien à montrer : pas de titre seul. */
export function WeekSection() {
  const { quests, loading } = useMyQuests();
  const coin = useMyCoin();
  // Lot de nuit (17/12/2026) : tant que les gestes se lisent, la section tient
  // déjà sa place (hauteur réservée) : sans cela, tout ce qui est dessous
  // descendait d'un coup à l'arrivée des gestes (CLS de /recompenses à 1,02).
  // Les tests ne passent pas ce drapeau : le rendu d'avant reste identique.
  // Lot CLE12d : les comptes d'équipe sont exclus du registre, la page le dit.
  const team = useAdmin().isAdmin === true;
  const [googleDone, setGoogleDone] = useState(false);
  useEffect(() => {
    try { if (window.localStorage.getItem(GOOGLE_LINE_DONE_KEY) === "1") setGoogleDone(true); } catch { /* stockage fermé */ }
  }, []);
  const list = quests && hasQuests(quests) ? sortedQuests(quests.quests) : [];
  if (loading && !quests) {
    return (
      <section id="gagner" aria-labelledby="gagner-h" aria-busy="true" className="scroll-mt-24 flex min-h-[300px] flex-col gap-[18px]" data-testid="rewards-week-loading">
        <SectionTitle id="gagner-h" title="Cette semaine" />
      </section>
    );
  }
  if (list.length === 0 && !coin && googleDone) return null;
  return (
    <section id="gagner" aria-labelledby="gagner-h" className="scroll-mt-24 flex flex-col gap-[18px]" data-testid="rewards-week">
      <SectionTitle id="gagner-h" title="Cette semaine" />
      {team && list.length > 0 && <p className="-mt-2 text-[13px] text-muted-foreground" data-testid="team-preview-note">{TEAM_PREVIEW_NOTE}</p>}
      <WeekAndBonus list={list} coin={coin} extra={googleDone ? null : <GoogleReviewLine onDone={() => setGoogleDone(true)} />} />
    </section>
  );
}

/** Lot CLE12 : le bloc « Récompenses en préparation » du cadrage du 08/12. */
export function RewardsSoon() {
  return (
    <section aria-labelledby="soon-h" className="flex flex-col gap-1.5 rounded-[18px] bg-[#1E4635] px-[22px] py-5 text-[#FAF8F5]" data-testid="rewards-soon">
      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#E3C27A]">{SOON.eyebrow}</p>
      <h2 id="soon-h" className="font-heading text-[20px] font-semibold">{SOON.title}</h2>
      <p className="text-[14.5px] leading-relaxed text-[#FAF8F5]/85">{SOON.text}</p>
    </section>
  );
}

/** Le guide des points : le barème complet, replié (retour du 12/12 : « un espace de manuel »). */
export function PointsGuide() {
  // Lot CLE12d : le barème suit keys_actions, lu à la première ouverture du guide.
  const [opened, setOpened] = useState(false);
  const actions = useKeysActions(opened);
  return (
    <details id="guide-points" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) setOpened(true); }} className="group scroll-mt-24 rounded-[18px] border border-[#EADFCD] bg-[#FFFDF9]" data-testid="rewards-points">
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
        <BaremeList actions={actions} />
      </div>
    </details>
  );
}

export { SectionTitle, GOLD };
