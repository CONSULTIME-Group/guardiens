/**
 * Lot CLE16 (27/12/2026, maquettes « PROPOSITION CLE16 » et « CLE16, suite », « Comme tu veux » de Jérémie) :
 * le centre de récompenses. Un seul bloc en tête (où en est la clé, puis le prochain pas et son bouton),
 * les six clés sur leur corde, puis des lignes qui s'ouvrent.
 *
 * Tous les hooks d'un composant sont appelés avant son premier retour (erreur React 310 du 10/12).
 */
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import LoadFailed from "@/components/shared/LoadFailed";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useKeysActions, useMyGrade, useMyQuests } from "@/hooks/useKeysGrades";
import { useRewardsSits } from "@/hooks/useRewardsSits";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { firstKey } from "@/lib/firstKey";
import { formatFirstName } from "@/lib/formatFirstName";
import {
  CARNET_LABEL, CARNET_PATH, COIN_ACTION, GRADE_RULE, TEAM_PREVIEW_NOTE, TRUSTPILOT_LINE, TRUSTPILOT_LINE_DONE_KEY,
  coinBonusLine, gradeCriteria, gradeRankLine, gradeTrack, mergeBareme, type KeysActionRow,
} from "@/lib/keysCarnet";
import { GRADES_PAGE_PATH, emblemSrc, gradeDef, gradeTitle, type GradeRule, type MyGrade } from "@/lib/keysGrades";
import { useMyProfile } from "@/lib/myProfile";
import { isActiveMember } from "@/lib/trustpilotInvite";
import { openTrustpilotReview } from "@/lib/trustpilotLinks";
import { firstKeyTitle, rewardsStep, type RewardsStep, type Space } from "@/lib/rewardsStep";
import { Link } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import type { MyCoin } from "@/lib/keysCoin";
import { useCarnet } from "./Carnet";
import { SeasonCircles } from "./CoinCarnet";

const fmt = (n: number) => n.toLocaleString("fr-FR");
export const LINK = "inline-flex min-h-11 items-center text-[17px] font-semibold text-primary underline underline-offset-4";
/** Brun des petits textes : 5,9 pour 1 sur la crème. */
const DEEP_BROWN = "text-[#7A5A1E]";
const SOFT = "text-[#524E47]";

/** Grain léger des grands aplats (charte : il se sent sans se voir). */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";
const HATCH = "repeating-linear-gradient(115deg, #E3C27A 0 5px, rgba(250,248,245,.25) 5px 10px)";

export function SectionTitle({ id, title }: { id: string; title: string }) {
  return <h2 id={id} className="font-heading text-[26px] font-semibold leading-[1.1] text-foreground lg:text-[32px]">{title}</h2>;
}

/** L'espace ouvert par le membre : il choisit le geste et les cartes proposés. */
export function useSpace(): Space {
  return useAuth().activeRole === "owner" ? "owner" : "sitter";
}

/* ------------------------------------------------------------------ */
/* En tête : la clé, puis le prochain pas                              */
/* ------------------------------------------------------------------ */

function KeySegments({ ribbon }: { ribbon: boolean }) {
  const rows = [
    { label: "La clé", done: true, now: false },
    { label: "Le ruban", done: ribbon, now: false },
    { label: "Votre nom", done: false, now: true },
  ];
  return (
    <ol className="m-0 flex list-none gap-2.5 p-0" data-testid="reward-key-steps">
      {rows.map((r) => (
        <li key={r.label} className="min-w-0 flex-1">
          <span aria-hidden="true" className={cn("block h-2.5 rounded-full", r.done ? "bg-[#E3C27A]" : "bg-[#FAF8F5]/25")} style={r.now ? { background: HATCH } : undefined} />
          <span className={cn("mt-1.5 flex items-center gap-1 text-[16px] font-semibold", r.now ? "text-[#F0D79C]" : r.done ? "" : "font-normal text-[#FAF8F5]/90")}>
            {r.done && <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />}{r.label}
            <span className="sr-only">{r.done ? ", obtenu" : ", à venir"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const UNIT: Record<string, [string, string]> = {
  points: ["point", "points"], facts: ["geste confirmé", "gestes confirmés"], weeks: ["semaine active", "semaines actives"],
  gardes: ["garde notée", "gardes notées"], families: ["famille de gestes", "familles de gestes"],
};

/** Ce que demande la clé suivante, une barre par condition. */
function KeyGauges({ grade }: { grade: MyGrade }) {
  const list = gradeCriteria(grade);
  if (!list.length) return <p className="m-0 text-[17px]" data-testid="reward-top-rank">{gradeRankLine(6)}, avec {fmt(grade.points)} points.</p>;
  return (
    <ul className={cn("m-0 grid list-none gap-x-2.5 gap-y-4 p-0", list.length === 3 ? "grid-cols-3" : "grid-cols-2")} data-testid="grade-criteria">
      {list.map((c) => (
        <li key={c.key} className="min-w-0">
          <span role="progressbar" aria-label={c.label} aria-valuemin={0} aria-valuemax={c.target} aria-valuenow={Math.min(c.current, c.target)} className="block h-2.5 overflow-hidden rounded-full bg-[#FAF8F5]/25">
            <span className="block h-full rounded-full bg-[#E3C27A]" style={{ width: `${Math.min(100, Math.round((c.current / c.target) * 100))}%` }} />
          </span>
          <strong className="mt-1.5 block text-[16px] font-semibold">{fmt(c.current)} sur {fmt(c.target)}</strong>
          <span className="block text-[16px] leading-snug text-[#FAF8F5]/90">{(UNIT[c.key] ?? [c.label, c.label])[c.target > 1 ? 1 : 0]}</span>
        </li>
      ))}
    </ul>
  );
}

function NextStep({ step }: { step: RewardsStep }) {
  const track = () => {
    trackEvent("keys_next_step_clicked", { source: CARNET_PATH, metadata: { key: step.key, week: !!step.quest } });
    if (step.quest) trackEvent("keys_quest_clicked", { source: CARNET_PATH, metadata: { code: step.quest.code, rank: step.quest.rank } });
  };
  return (
    <div className="flex flex-col items-start justify-center px-[18px] pb-5 pt-5 lg:px-10 lg:py-9" data-testid="next-step" data-step={step.key}>
      <p className={cn("m-0 text-[16px] font-semibold", DEEP_BROWN)}>{step.eyebrow}</p>
      <h2 className="m-0 mt-1 font-heading text-[26px] font-semibold leading-[1.15] text-foreground">{step.title}</h2>
      <p className="m-0 mt-2 text-[17px] leading-normal text-[#3D3A33]">{step.text}</p>
      <Button asChild size="lg" className="mt-4">
        <Link to={step.cta.to} onClick={track}>{step.cta.label}</Link>
      </Button>
      {step.second && (
        <Link to={step.second.to} className={cn(LINK, "mt-2.5")} data-testid="next-step-second"
          onClick={() => trackEvent("keys_next_step_clicked", { source: CARNET_PATH, metadata: { key: step.second!.key, second: true } })}>
          {step.second.label}
        </Link>
      )}
      {step.weekDone && (
        <p className="m-0 mt-2 flex items-start gap-1.5 text-[16px] text-primary" data-testid="week-done">
          <Check className="mt-1 h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />{step.weekDone}
        </p>
      )}
    </div>
  );
}

export function RewardsTop() {
  const { enabled, grade, user } = useCarnet();
  const { loading: gradeLoading } = useMyGrade();
  const { quests, loading: questsLoading } = useMyQuests();
  const actions = useKeysActions(enabled);
  const space = useSpace();
  const profile = useMyProfile(user?.id);
  const sits = useRewardsSits(enabled ? user?.id : undefined, space);
  // Lot CLE12d : les comptes d'équipe sont exclus du registre, la page le dit.
  const team = useAdmin().isAdmin === true;
  const qc = useQueryClient();
  // La place est tenue pendant la lecture : le bloc arrive d'un coup, rien ne descend dessous.
  if (!enabled || gradeLoading || questsLoading || profile.isLoading || sits.loading) {
    return <div aria-busy="true" className="min-h-[560px] rounded-[22px] bg-[#FBF6EC] lg:min-h-[348px] lg:rounded-[28px]" data-testid="rewards-top-loading" />;
  }
  if (!grade || !user) {
    return <LoadFailed what="Votre clé n'a pas pu être lue." onRetry={() => { void qc.invalidateQueries({ queryKey: ["keys-my-grade"] }); }} />;
  }
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const first = formatFirstName(user.firstName);
  const { review, liveSitId } = sits;
  const step = rewardsStep({ grade, space, quests, actions, profile: profile.data, review, liveSitId, profileHref: `/gardiens/${user.id}` });
  const k = level === 1 ? firstKey(grade, profile.data, space, review) : null;
  return (
    <section aria-labelledby="rewards-top-h" className="overflow-hidden rounded-[22px] bg-[#FBF6EC] lg:rounded-[28px]" data-testid="grade-card">
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="relative flex flex-col justify-center gap-5 px-[18px] py-6 text-[#FAF8F5] lg:gap-8 lg:p-10" style={{ background: "linear-gradient(140deg, #1E4635 0%, #2C6D50 100%)" }} data-tour="grade">
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: GRAIN }} />
          <div className="relative flex items-center gap-[18px]">
            {level === 1
              ? <img src={`/cles/cle-a-votre-nom-${k?.image ?? 1}-240.webp`} alt="Votre clé, encore sans votre nom" width={176} height={192} className="h-[127px] w-[116px] shrink-0 -rotate-6 object-contain lg:h-[192px] lg:w-[176px]" />
              : <img src={emblemSrc(level, 320)} alt={`Votre clé : ${gradeDef(level).key}`} width={176} height={176} className="h-[116px] w-[116px] shrink-0 -rotate-6 object-contain lg:h-[176px] lg:w-[176px]" />}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[16px] text-[#FAF8F5]/90" data-testid="grade-card-rank">
                {first ? `${first}, ` : ""}{level === 1 ? `${fmt(grade.points)} point${grade.points > 1 ? "s" : ""}` : "votre grade"}
              </span>
              <h2 id="rewards-top-h" className="m-0 font-heading text-[24px] font-semibold leading-[1.12] lg:text-[32px]" data-testid="grade-card-title">
                {level === 1 ? firstKeyTitle(grade, review, actions) : gradeTitle(level, grade.commune)}
              </h2>
            </div>
          </div>
          <div className="relative">{k ? <KeySegments ribbon={k.ribbon} /> : <KeyGauges grade={grade} />}</div>
          {level > 1 && !grade.show_grade && <p className="relative m-0 text-[16px] text-[#FAF8F5]/90">Votre grade est masqué sur votre profil. Vous pouvez l'afficher dans vos réglages.</p>}
        </div>
        <NextStep step={step} />
      </div>
      {team && <p className={cn("m-0 border-t border-[#EADFCD] px-[18px] py-3 text-[16px] lg:px-10", SOFT)} data-testid="team-preview-note">{TEAM_PREVIEW_NOTE}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Les six clés                                                        */
/* ------------------------------------------------------------------ */

/** Hauteur de la corde au-dessus de chaque clé (y = 24 + 196 t(1 - t), au centre des six colonnes). */
const ROPE_Y = ["xl:pt-[39px]", "xl:pt-[60px]", "xl:pt-[71px]", "xl:pt-[71px]", "xl:pt-[60px]", "xl:pt-[39px]"];

/** « 6 gestes confirmés, dont 2 gardes notées ». */
export function keyRuleLine(rule: GradeRule): string {
  const parts = [`${rule.facts} ${rule.facts > 1 ? "gestes confirmés" : "geste confirmé"}`];
  if (rule.weeks) parts.push(`${rule.weeks} semaines actives`);
  if (rule.gardes) parts.push(`dont ${rule.gardes} ${rule.gardes > 1 ? "gardes notées" : "garde notée"}`);
  if (rule.families) parts.push(rule.families >= 3 ? "dans les 3 familles de gestes" : `dans ${rule.families} familles de gestes`);
  return parts.join(", ");
}

export function SixKeys() {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  return (
    <section id="trousseau" aria-labelledby="six-cles-h" className="flex scroll-mt-24 flex-col gap-5 xl:gap-3" data-testid="six-cles">
      <SectionTitle id="six-cles-h" title="Les six clés" />
      <div className="relative">
        <svg aria-hidden="true" height="76" viewBox="0 0 1000 76" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-[76px] w-full xl:block">
          <path d="M4 24 Q 500 122 996 24" stroke="#C9AE88" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
        <ol aria-label={`Les six clés, vous avez la clé ${level} sur 6`} className="relative m-0 flex list-none flex-col p-0 xl:grid xl:grid-cols-6 xl:gap-x-3.5" data-testid="six-cles-list">
          {gradeTrack().map((t, i) => {
            const current = t.level === level;
            const next = t.level === level + 1;
            return (
              <li key={t.level} aria-current={current ? "step" : undefined} className={cn("relative flex items-start gap-4 pb-6 last:pb-0 xl:flex-col xl:items-center xl:gap-1.5 xl:pb-0 xl:text-center", ROPE_Y[i])}>
                {i < 5 && <span aria-hidden="true" className="absolute bottom-0 left-[33px] top-[68px] w-0.5 bg-[#C9AE88] xl:hidden" />}
                <span aria-hidden="true" className="hidden h-5 w-0.5 bg-[#C9AE88] xl:-mb-1.5 xl:block" />
                <img src={emblemSrc(t.level, 320)} alt="" width={116} height={116} loading="lazy"
                  className={cn("h-[68px] w-[68px] shrink-0 object-contain", t.level <= level + 1 ? "xl:h-[116px] xl:w-[116px]" : "opacity-70 saturate-[.45] xl:h-[100px] xl:w-[100px]")} />
                <div className="flex min-h-[68px] min-w-0 flex-col justify-center gap-0.5">
                  <strong className="font-heading text-[19px] font-semibold leading-tight text-foreground">{gradeTitle(t.level, grade.commune)}</strong>
                  <span className={cn("text-[16px] leading-snug", SOFT)}>
                    {t.rule ? <>{fmt(t.points)} points<span className="xl:hidden">, </span><span className="xl:block">{keyRuleLine(t.rule)}</span></> : "À l'inscription"}
                  </span>
                  {current && <span className="text-[16px] font-semibold text-primary">Vous êtes ici</span>}
                  {next && <span className={cn("text-[16px] font-semibold", DEEP_BROWN)}>Votre prochaine clé</span>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Les lignes qui s'ouvrent                                            */
/* ------------------------------------------------------------------ */

/** Une ligne qui dit ce qu'elle contient. Fermée, son contenu n'est pas monté. L'adresse #id l'ouvre. */
export function RewardRow({ id, title, sub, children }: { id: string; title: string; sub?: string | null; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    setOpen(true);
    document.getElementById(id)?.scrollIntoView();
  }, [id]);
  return (
    <li id={id} className="scroll-mt-24 border-t border-[#E4D9C8]" data-testid={`rewards-row-${id}`}>
      <button type="button" aria-expanded={open} className="flex min-h-[68px] w-full items-center justify-between gap-3 py-2.5 text-left"
        onClick={() => { if (!open) trackEvent("keys_rewards_row_opened", { metadata: { row: id } }); setOpen(!open); }}>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-heading text-[19px] font-semibold leading-tight text-foreground">{title}</span>
          {sub && <span className={cn("text-[16px] leading-snug", SOFT)}>{sub}</span>}
        </span>
        <ChevronDown className={cn("h-5 w-5 shrink-0 text-primary transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && <div className="flex flex-col gap-4 pb-7 pt-1">{children}</div>}
    </li>
  );
}

/** Le défi du coin, une fois qu'un premier geste l'a lancé. */
export function CoinDetails({ coin }: { coin: MyCoin }) {
  return (
    <>
      <SeasonCircles target={coin.season_target} done={coin.season_done} size={26} />
      <p className="m-0 text-[16px] leading-relaxed text-[#3D3A33]">{coinBonusLine(coin)}</p>
      <Link to={COIN_ACTION.href} className={cn(LINK, "self-start")}>{COIN_ACTION.label}</Link>
    </>
  );
}

export function BaremeList({ actions }: { actions?: ReadonlyArray<KeysActionRow> | null }) {
  return (
    <div className="gap-10 md:columns-2" data-testid="carnet-bareme">
      {mergeBareme(actions).map((f) => (
        <div key={f.title} className="mb-6 break-inside-avoid">
          <h3 className="mb-1 font-heading text-[18px] font-semibold text-foreground">{f.title}</h3>
          <ul className="m-0 list-none p-0">
            {f.rows.map((r) => (
              <li key={r.code} className="flex items-baseline gap-2 py-1.5">
                <span className="text-[16px] leading-snug text-foreground">
                  {r.label}
                  {r.cap && <span className={cn("block", SOFT)}>{r.cap}</span>}
                </span>
                <span aria-hidden="true" className="min-w-4 flex-1 -translate-y-1 border-b-[1.5px] border-dotted border-[#D6C5AC]" />
                <strong className={cn("font-heading text-[18px] font-semibold", DEEP_BROWN)}>+{r.points}</strong>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Le guide des points : le barème suit keys_actions, lu à l'ouverture de la ligne. */
export function PointsGuide() {
  const actions = useKeysActions(true);
  return (
    <>
      <p className="m-0 text-[16px] leading-relaxed text-[#3D3A33]">{GRADE_RULE}</p>
      <BaremeList actions={actions} />
      <Link to={GRADES_PAGE_PATH} className={cn(LINK, "self-start")}>Tout savoir sur les grades</Link>
    </>
  );
}

/**
 * Lots CLE12 et TRU4 : l'avis Trustpilot, un geste libre hors du jeu (aucun point). Montré aux membres
 * actifs seulement, jamais à l'équipe ; la phrase se range après le clic.
 */
export function TrustpilotLine() {
  const { user } = useAuth();
  const team = useAdmin();
  const [done, setDone] = useState(() => { try { return window.localStorage.getItem(TRUSTPILOT_LINE_DONE_KEY) === "1"; } catch { return false; } });
  const { data: active } = useQuery({ queryKey: ["member-active", user?.id], queryFn: () => isActiveMember(user?.id as string), enabled: !!user?.id && !done && !team.loading && !team.isAdmin, staleTime: Infinity, retry: false });
  const shown = !done && active === true;
  const click = () => {
    try { window.localStorage.setItem(TRUSTPILOT_LINE_DONE_KEY, "1"); } catch { /* stockage fermé : la phrase reste */ }
    openTrustpilotReview("rewards", user?.id);
    setDone(true);
  };
  if (!shown) return null;
  return (
    <p className={cn("m-0 text-[16px] leading-relaxed", SOFT)} data-testid="trustpilot-line">
      {TRUSTPILOT_LINE.text}{" "}
      <button type="button" onClick={click} className="-my-2.5 min-h-11 font-semibold text-primary underline underline-offset-4" data-testid="trustpilot-line-cta">{TRUSTPILOT_LINE.cta}</button>
    </p>
  );
}

