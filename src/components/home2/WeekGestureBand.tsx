/** Lot TDB2d : la page du carnet, sous l'action principale. Le geste, ce qu'il rapporte, le chemin vers la clé. */
import { Check } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useCarnet, BROWN, GOLD, PAPER, TORN_BOTTOM } from "@/components/keys/Carnet";
import FirstKeyBand, { KeyCompleteBand } from "./FirstKeyBand";
import { useAuth } from "@/contexts/AuthContext";
import { useKeysActions, useMyQuests } from "@/hooks/useKeysGrades";
import { CARNET_PATH } from "@/lib/keysCarnet";
import { celebrateKey, firstKey, reviewTitle, withConfirmedGesture, type HomeReview } from "@/lib/firstKey";
import { formatFirstName } from "@/lib/formatFirstName";
import { emblemSrc, nextGrade } from "@/lib/keysGrades";
import { SERIES_TARGET, questWhy, weekdayDayMonth } from "@/lib/keysQuests";
import { localTodayIso } from "@/lib/localDate";
import { useMyProfile } from "@/lib/myProfile";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { trackHome } from "./parts";
import { gestureProgress, onlyConfirmedMissing, pickWeekGesture, type HomeMode } from "@/lib/weekGesture";

const SAME_LINE: Partial<Record<HomeMode, string>> = {
  opening: "Postuler à cette garde",
  profile: "Compléter votre profil",
  candidates: "Répondre à vos candidats",
  online: "Proposer votre garde à trois gardiens",
  start: "Publier vos dates",
};

/** Lot TDB3 : le geste de l'écran, dit en une ligne sous le bouton. */
const SAME_VERB: Partial<Record<HomeMode, string>> = {
  opening: "Postuler",
  profile: "Compléter votre profil",
  candidates: "Répondre",
  online: "Proposer votre garde",
  start: "Publier vos dates",
};

/** Le geste de la semaine quand l'écran ne le porte pas déjà : une porte de plus dans « autour de vous ». */
export function useGestureDoor(mode: HomeMode): { title: string; sub: string; cta: string; to: string; img: string; onClick: (space: "owner" | "sitter") => void } | null {
  const { enabled, grade } = useCarnet();
  const { quests } = useMyQuests();
  const actions = useKeysActions(enabled);
  if (!enabled || !grade) return null;
  const g = pickWeekGesture(quests, grade, mode, actions);
  if (!g || g.done || g.same || !g.href) return null;
  return {
    title: g.quest.title, sub: `Votre geste de la semaine, +${g.gain}\u00a0points.`, cta: g.quest.cta_label, to: g.href, img: emblemSrc(Math.max(1, Math.min(6, grade.level || 1)), 96),
    onClick: (space) => { void trackEvent("keys_quest_clicked", { source: "/dashboard", metadata: { code: g.quest.code, rank: g.quest.rank, role: space, version: 3 } }); },
  };
}

/** Quatre semaines, quatre clés : la série se voit d'un coup d'œil. */
function Weeks({ n }: { n: number }) {
  const shown = Math.min(SERIES_TARGET, n);
  return (
    <span className="flex items-center gap-2" role="img" aria-label={`${n} semaine${n > 1 ? "s" : ""} d'affilée`}>
      <span aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: SERIES_TARGET }, (_, i) => (
          <svg key={i} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={i < shown ? GOLD : "#D3C4AC"} strokeWidth="2.4" strokeLinecap="round">
            <circle cx="8" cy="8" r="4.5" fill={i < shown ? "#F3DDA9" : "none"} /><path d="M11.5 11.5L20 20M16 16l3-3" />
          </svg>
        ))}
      </span>
      <span aria-hidden="true" className="whitespace-nowrap text-[15px] text-foreground/75">{n > SERIES_TARGET ? `${n} semaines d'affilée` : `${n} semaine${n > 1 ? "s" : ""} sur ${SERIES_TARGET}`}</span>
    </span>
  );
}

export default function WeekGestureBand({ mode, space, late, review = null, line = false, part }: { /** Sous une photo : la ligne dans la colonne du texte, le bloc de la clé sous la photo, sur toute la largeur. */ part?: "line" | "block"; mode: HomeMode; /** Lot TDB3 : une ligne sous le bouton. La clé complète et l'avis attendu gardent leur bloc. */ line?: boolean; space: "owner" | "sitter"; /** Candidat en attente depuis plus de 72 h. */ late?: boolean; /** Garde finie, avis du membre encore attendu. */ review?: HomeReview | null }) {
  const { enabled, grade } = useCarnet();
  const { quests } = useMyQuests();
  const actions = useKeysActions(enabled);
  const { user } = useAuth();
  const { data: profile } = useMyProfile(user?.id);
  if (!enabled || !grade) return null;
  const g = pickWeekGesture(quests, grade, mode, actions, late);
  const level = Math.max(1, Math.min(6, grade.level || 1));
  const p = gestureProgress(grade, g);
  const next = weekdayDayMonth(quests?.next_week);
  const missing = onlyConfirmedMissing(grade);
  const open = g && !g.done;
  const trackGesture = () => { if (g) trackEvent("keys_quest_clicked", { source: "/dashboard", metadata: { code: g.quest.code, rank: g.quest.rank, role: space, version: 2 } }); };
  const trackKey = (target: string) => trackHome(space, target);

  if (user?.id && celebrateKey(level, user.id, localTodayIso())) {
    return part === "line" ? null : <KeyCompleteBand firstName={formatFirstName(user.firstName) || null} profileHref={`/gardiens/${user.id}`} shown={grade.show_grade !== false} />;
  }
  const k = firstKey(grade, profile, space, review);
  if (k && review) {
    return part === "line" ? null : <FirstKeyBand k={k} eyebrow={grade.points >= 50 ? "Vos deux avis, et la clé est à vous" : "Votre garde est finie"} title={reviewTitle(review, space)} onLink={() => trackKey("cle_avis")} />;
  }
  if (part === "block") return null;
  if (line) {
    const said = g?.done
      ? `Geste de la semaine fait.${next ? ` Le prochain arrive ${next}.` : ""}`
      : k?.current === "ribbon" ? k.text
      : !open || !g.same ? null
      : k ? `${SAME_VERB[mode] ?? g.quest.title} vous rapproche de votre nom sur la clé.`
      // Au dernier grade, il n'y a plus de chemin à dire : les points s'ajoutent.
      : !nextGrade(grade) ? `${SAME_VERB[mode] ?? g.quest.title} les ajoute à vos ${grade.points.toLocaleString("fr-FR")}\u00a0points.` : p.text;
    if (!said) return null;
    const link = k?.current === "ribbon" && mode !== "profile" ? k.link : null;
    return (
      <div data-testid="week-gesture" data-line="true" data-first-key={k?.current} data-done={g?.done ? "true" : "false"} className="mt-4 flex items-center gap-3 text-[16px] leading-snug text-foreground/80">
        <Link to={CARNET_PATH} aria-label="Centre de récompenses" className="shrink-0"><img src={emblemSrc(level, 96)} alt="" width={44} height={44} className="h-11 w-11 -rotate-6 object-contain" /></Link>
        <p className="m-0 text-pretty lg:max-w-[380px] lg:text-balance">
          {open && g.same && <><b className="whitespace-nowrap font-semibold text-[#7A5A1E]">+{g.gain}{"\u00a0"}points.</b> </>}{said}
          {link && <> <Link to={link.to} onClick={() => trackKey("cle_ruban")} className="inline-flex min-h-[32px] items-center font-semibold text-primary underline underline-offset-4">{link.label}</Link></>}
        </p>
      </div>
    );
  }
  if (k) {
    // Profil à compléter : le bouton de l'écran y mène déjà.
    if (mode === "profile") k.link = null;
    const own = open && !g.same && g.href ? { to: g.href, label: g.quest.cta_label, onClick: trackGesture } : null;
    return (
      <FirstKeyBand k={own ? withConfirmedGesture(k, g!.quest.code) : k} done={!!g?.done} gain={open ? g.gain : null}
        eyebrow={g?.done ? "Geste de la semaine fait" : "Votre geste de la semaine"}
        title={g?.same ? SAME_LINE[mode] ?? g.quest.title : g?.quest.title ?? "Un geste par semaine suffit"}
        why={own ? questWhy(g!.quest) : g?.done && next ? `Le prochain arrive ${next}.` : null}
        cta={own} onLink={() => trackKey("cle_ruban")} />
    );
  }
  return (
    <section data-testid="week-gesture" data-same={g?.same ? "true" : "false"} data-done={g?.done ? "true" : "false"} aria-labelledby="week-gesture-title"
      className="mt-7 px-4 pb-8 pt-5 lg:mt-10 lg:px-7 lg:pb-9" style={{ background: PAPER, clipPath: TORN_BOTTOM }}>
      <div className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 lg:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-8">
        <Link to={CARNET_PATH} aria-label="Centre de récompenses" className="shrink-0">
          <img src={emblemSrc(level, 96)} alt="" width={72} height={72} className="h-[72px] w-[72px] -rotate-[8deg] object-contain" />
        </Link>
          <div className="min-w-0">
            <p className="m-0 text-[15px] font-semibold" style={{ color: BROWN }}>{g?.done ? "Geste de la semaine fait" : open && missing && !g.same ? "Un geste, et la clé est à vous" : "Votre geste de la semaine"}</p>
            <h2 id="week-gesture-title" className="m-0 mt-0.5 font-heading text-[21px] font-semibold leading-tight lg:text-[24px]">
              {g?.done ? <span className="inline-flex items-start gap-2"><Check className="mt-0.5 h-6 w-6 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />{g.quest.title}</span> : g?.same ? SAME_LINE[mode] ?? g.quest.title : g?.quest.title ?? "Un geste par semaine suffit"}
            </h2>
            {open && !g.same && <p className="m-0 mt-1 text-[16px] leading-snug text-foreground/75">{questWhy(g.quest)}</p>}
            {open && !g.same && g.href && (
              <Link to={g.href} onClick={trackGesture}
                className="inline-flex min-h-[44px] items-center text-[17px] font-semibold text-primary underline underline-offset-4">{g.quest.cta_label}</Link>
            )}
            {g?.done && next && <p className="m-0 mt-1 text-[16px] text-foreground/75">Le prochain arrive {next}.</p>}
          </div>
          <div className="col-span-2 min-w-0 lg:col-span-1 lg:pt-1">
            <div className="flex items-baseline justify-between gap-3">
              {open && <span className="whitespace-nowrap font-heading text-[22px] font-semibold leading-none text-[#7A5A1E]">+{g.gain} points</span>}
              <Weeks n={quests?.series ?? 0} />
            </div>
            <span aria-hidden="true" className="relative mt-2.5 block h-2.5 overflow-hidden rounded-full bg-[#E8DCC8]">
              {open && p.after > p.now && <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${p.after}%`, background: `repeating-linear-gradient(115deg, ${GOLD} 0 5px, #E3C27C 5px 10px)` }} />}
              <span className={cn("absolute inset-y-0 left-0 rounded-full bg-primary")} style={{ width: `${Math.max(4, p.now)}%` }} />
            </span>
            <p className="m-0 mt-2 text-[15px] leading-snug text-foreground/80" data-testid="week-gesture-progress">{p.text}</p>
          </div>
      </div>
    </section>
  );
}
