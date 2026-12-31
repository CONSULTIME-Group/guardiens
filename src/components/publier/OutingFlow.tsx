/**
 * Lot PUBL1 (prototype validé par Jérémie le 31/12/2026, 14 h 14) : proposer une sortie, une question à la fois.
 * L'idée, le rendez-vous, avec qui, puis l'invitation relue. « Juste envie » passe par les groupes de sortie (perron_say_yes).
 * L'enregistrement et la mesure restent dans SortieCreate.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import OutingPlaceField from "@/components/outings/OutingPlaceField";
import PublishShell, { AlmaSays, PB_LINK, PbCounter, PbField, pbChip } from "@/components/publier/PublishShell";
import Invitation from "@/components/publier/Invitation";
import { IDEA_ART } from "@/components/publier/ideaArt";
import { trackEvent } from "@/lib/analytics";
import { parisToday } from "@/lib/almaPublish";
import { fetchMyOwnerProfile, fetchMySitterProfile } from "@/lib/myProfile";
import { sayYes } from "@/lib/perronsData";
import { capital, isNamedActivity, monthName, monthsAhead, refusalText, type PerronResult } from "@/lib/perrons";
import { OUTING_HOUR_CHIPS, type NearbyCopy } from "@/lib/nearbyMembers";
import {
  activitiesForCategory, OUTING_ACTIVITY_LABELS, OUTING_CAPACITY_MAX, OUTING_CAPACITY_MIN, OUTING_CATEGORIES, OUTING_COPY, OUTING_DESCRIPTION_MAX, OUTING_PLACE_KINDS, OUTING_TITLE_MAX, outingDateLabel, outingPath,
  type OutingDraft, type OutingDraftField,
} from "@/lib/outings";
import { composeOutingText, draftFromIdea, DURATIONS, EMPTY_EXTRAS, followChoices, guessCategory, hourLabel, RAIN, SIGNS, weekendDays, type OutingExtras } from "@/lib/outingStory";
import { moodsOf, OUTING_IDEAS, outingIdeas, seasonOf, terrainsOf, type Mood, type OutingIdea } from "@/lib/publishIdeas";

export type OutingStep = "depart" | "quoi" | "rdv" | "qui" | "relire" | "envie" | "note";
const DATED: readonly OutingStep[] = ["quoi", "rdv", "qui", "relire"];
/** Les champs demandés à chaque étape : on n'avance pas sur un manque, et le message s'affiche sous le champ. */
const STEP_FIELDS: Partial<Record<OutingStep, OutingDraftField[]>> = {
  quoi: ["title", "category", "activity"], rdv: ["date", "time", "placeKind", "placeLabel", "city"], qui: ["capacity", "fee"], relire: ["title", "description"],
};
const PAGE = 4;

export interface OutingFlowProps {
  userId: string;
  firstName: string;
  draft: OutingDraft;
  patch: (p: Partial<OutingDraft>) => void;
  /** Tous les manques du brouillon, lus au moment de continuer. */
  missing: (d: OutingDraft) => Partial<Record<OutingDraftField, string>>;
  serverErrors: Partial<Record<OutingDraftField, string>>;
  home: { lat: number; lng: number } | null;
  postalCode: string | null;
  city: string;
  groups: boolean;
  start: OutingStep;
  /** Une rubrique choisie avant d'arriver (?categorie=). */
  mood: Mood | null;
  /** Vrai pour une sortie neuve, sans texte déjà préparé : le brouillon se garde dans l'onglet. */
  keep: boolean;
  /** Une sortie passée, reproposée à un autre jour. */
  again: boolean;
  nearby: NearbyCopy | null;
  submitting: boolean;
  onPublish: (d: OutingDraft) => void;
  onStep: (s: OutingStep) => void;
  onWished: () => void;
}

const keyOf = (userId: string) => `guardiens_sortie_en_cours:${userId}`;
type Saved = { draft: OutingDraft; extras: OutingExtras; idea: string | null };
const readSaved = (userId: string): Saved | null => {
  try { const v = JSON.parse(window.sessionStorage.getItem(keyOf(userId)) ?? "null") as Saved | null; return v?.draft?.title ? v : null; } catch { return null; }
};
export const forgetOuting = (userId: string) => { try { window.sessionStorage.removeItem(keyOf(userId)); } catch { /* stockage indisponible */ } };

export default function OutingFlow(p: OutingFlowProps) {
  const { draft, patch } = p;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const asked = params.get("etape") as OutingStep | null;
  const [extras, setExtras] = useState<OutingExtras>(EMPTY_EXTRAS);
  const [ideaKey, setIdeaKey] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [mood, setMood] = useState<Mood | null>(p.mood);
  const [page, setPage] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<OutingDraftField, string>>>({});
  const [otherDay, setOtherDay] = useState(false);
  const [otherTime, setOtherTime] = useState(false);
  const [wish, setWish] = useState<PerronResult | null>(null);
  const [wishing, setWishing] = useState(false);
  const pushed = useRef(0);

  // Page rechargée en plein parcours : la saisie revient. Sinon elle est proposée sur le premier écran.
  useEffect(() => {
    const s = p.keep ? readSaved(p.userId) : null;
    if (!s) return;
    if (asked && DATED.includes(asked)) restore(s); else setSaved(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const restore = (s: Saved) => { patch(s.draft); setExtras({ ...EMPTY_EXTRAS, ...s.extras }); setIdeaKey(s.idea); setSaved(null); };
  useEffect(() => {
    if (!p.keep || !draft.title.trim()) return;
    try { window.sessionStorage.setItem(keyOf(p.userId), JSON.stringify({ draft, extras, idea: ideaKey })); } catch { /* stockage indisponible */ }
  }, [p.keep, p.userId, draft, extras, ideaKey]);

  const today = useRef(parisToday()).current;
  const season = seasonOf(today, p.postalCode);
  const terrains = useMemo(() => terrainsOf(p.postalCode, p.city), [p.postalCode, p.city]);
  const { data: tastes = [] } = useQuery({
    queryKey: ["publish-tastes", p.userId], staleTime: 300_000,
    queryFn: async () => {
      const [a, b] = await Promise.all([fetchMySitterProfile(p.userId), fetchMyOwnerProfile(p.userId)]);
      return [...new Set([a.data?.interests, b.data?.interests].flatMap((v) => (Array.isArray(v) ? v : [])))].filter((v): v is string => typeof v === "string");
    },
  });
  const { ideas, matched } = useMemo(() => outingIdeas({ season, terrains, tastes, mood }), [season, terrains, tastes, mood]);
  const moods = useMemo(() => moodsOf(season, terrains), [season, terrains]);
  const pages = Math.max(1, Math.ceil(ideas.length / PAGE));
  const shown = ideas.slice((page % pages) * PAGE, (page % pages) * PAGE + PAGE);
  const idea = OUTING_IDEAS.find((i) => i.key === ideaKey && i.title === draft.title) ?? OUTING_IDEAS.find((i) => i.key === ideaKey) ?? null;
  const days = useRef(weekendDays()).current;
  const months = useMemo(() => monthsAhead(today, 3), [today]);
  const [month, setMonth] = useState(months[0]);

  // Une étape ouverte sans sortie commencée ramène au début.
  const wanted = asked && (DATED.includes(asked) || (p.groups && ["depart", "envie", "note"].includes(asked))) ? asked : p.start;
  const step: OutingStep = wanted === "note" && !wish?.ok ? "envie" : ["rdv", "qui", "relire"].includes(wanted) && !draft.title.trim() ? p.start : wanted;
  const { onStep } = p;
  useEffect(() => { onStep(step); }, [step, onStep]);

  const go = (next: OutingStep) => { pushed.current += 1; setErrors({}); setParams((prev) => { const q = new URLSearchParams(prev); q.set("etape", next); return q; }); };
  const back = () => {
    if (pushed.current > 0) { pushed.current -= 1; navigate(-1); return; }
    const at = DATED.indexOf(step);
    if (at > 0 && step !== p.start) setParams((prev) => { const q = new URLSearchParams(prev); q.set("etape", DATED[at - 1]); return q; }, { replace: true });
    else navigate("/publier");
  };
  const check = (s: OutingStep): boolean => {
    const all = p.missing(draft);
    const found = Object.fromEntries((STEP_FIELDS[s] ?? []).filter((f) => all[f]).map((f) => [f, all[f]]));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return true;
    trackEvent("outing_submit_blocked", { metadata: { fields: Object.keys(found), step: s } });
    window.setTimeout(() => document.getElementById(`outing-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 30);
    return false;
  };
  const next = () => { if (check(step)) go(DATED[DATED.indexOf(step) + 1]); };
  const publish = () => {
    // Un manque se corrige là où il se demande.
    for (const s of DATED) if (!check(s)) { if (s !== step) { setParams((prev) => { const q = new URLSearchParams(prev); q.set("etape", s); return q; }); pushed.current += 1; } return; }
    p.onPublish({ ...draft, description: composeOutingText(draft.description, extras, draft.setting === "outdoor") });
  };
  const pick = (i: OutingIdea) => { setIdeaKey(i.key); setExtras((x) => ({ ...x, bring: i.bring })); patch(draftFromIdea(i)); setErrors({}); setOtherTime(false); };
  const writeOwn = (title: string) => {
    const category = guessCategory(title);
    if (ideaKey) { setIdeaKey(null); setExtras((x) => ({ ...x, bring: "" })); patch({ title, description: "", category, activity: "", activityNote: "", placeNote: "", time: "" }); return; }
    patch({ title, ...(draft.category && !category ? {} : { category, activity: "", activityNote: "" }) });
  };
  const flip = (v: string) => setExtras((x) => ({ ...x, follow: x.follow.includes(v) ? x.follow.filter((f) => f !== v) : [...x.follow, v] }));
  const err = { ...p.serverErrors, ...errors };
  const outdoor = draft.setting === "outdoor";
  const free = draft.capacity - draft.reserved;

  const sayWish = async () => {
    if (wishing || !check("quoi")) return;
    const named = isNamedActivity(draft.activity) ? draft.activity : null;
    trackEvent("perron_wish", { metadata: { activity: named ?? "autre", month: month.slice(0, 7), member: true, from: "publier" } });
    setWishing(true);
    const r = await sayYes(named
      ? { category: draft.category || "autre", activity: named, month }
      : { category: draft.category || "autre", activity: "autre", month, note: (draft.activityNote || draft.title).slice(0, 40) });
    setWishing(false);
    setWish(r);
    if (r.ok) { p.onWished(); forgetOuting(p.userId); go("note"); }
  };

  const art = idea ? IDEA_ART[idea.art] : null;
  const paper = <Invitation draft={draft} extras={extras} art={art} firstName={p.firstName} month={step === "envie" || step === "note" ? monthName(month) : undefined} />;
  const shell = {
    mood: "sortie" as const, name: "Votre sortie", stepKey: step, back: { label: step === p.start && pushed.current === 0 ? "Publier" : "Retour", onClick: back }, paper,
    peek: { open: "Voir l'invitation", close: "Cacher l'invitation" },
    ...(DATED.includes(step) ? { step: { at: DATED.indexOf(step) + 1, of: 4, label: { quoi: "L'idée", rdv: "Le rendez-vous", qui: "Avec qui", relire: "Relire" }[step as "quoi"] } } : {}),
  };

  const chooser = (
    <>
      {saved && (
        <p className="m-0 flex flex-wrap items-center gap-x-4 rounded-2xl bg-pastel-sage px-4 py-2 text-[17px] text-pastel-sage-ink">
          <span>« {saved.draft.title} » vous attend.</span>
          <button type="button" className={PB_LINK} onClick={() => { restore(saved); if (step === "quoi") return; go("quoi"); }}>Reprendre</button>
        </p>
      )}
      <div className="flex flex-col gap-3">
        <div className="pb-moods" role="group" aria-label="Vos envies">
          {([null, ...moods] as Array<Mood | null>).map((m) => <button key={m ?? "tout"} type="button" aria-pressed={mood === m} className={pbChip(mood === m)} onClick={() => { setMood(m); setPage(0); }}>{m ?? "Pour vous"}</button>)}
        </div>
        <div className="pb-ideas" data-testid="outing-ideas">
          {shown.map((i) => (
            <button key={i.key} type="button" className="pb-idea" aria-pressed={ideaKey === i.key} onClick={() => pick(i)}>
              <img src={IDEA_ART[i.art]} alt="" loading="lazy" />
              <span><b className="block font-heading text-[20px] font-semibold leading-tight">{i.title}</b><span className="mt-0.5 block text-[16px] leading-snug text-foreground/75">{i.promise}</span></span>
            </button>
          ))}
        </div>
        {pages > 1 && <button type="button" className={`${PB_LINK} self-start`} onClick={() => setPage((n) => n + 1)}>D'autres idées</button>}
      </div>
      <PbField label="Ou la vôtre" id="outing-title" error={err.title}>
        <Input value={ideaKey ? "" : draft.title} maxLength={OUTING_TITLE_MAX} aria-label="Votre idée de sortie" placeholder="Une idée que personne n'a eue" onChange={(e) => writeOwn(e.target.value)} className="h-[52px] bg-card text-[17px] md:text-[17px]" />
      </PbField>
      {!ideaKey && draft.title.trim().length >= 4 && (
        <PbField label="C'est plutôt" id="outing-category" error={err.category}>
          <div className="flex flex-wrap gap-2">
            {OUTING_CATEGORIES.map((c) => <button key={c.value} type="button" aria-pressed={draft.category === c.value} className={pbChip(draft.category === c.value)} onClick={() => patch({ category: c.value, activity: "", activityNote: "" })}>{c.label}</button>)}
          </div>
          {step === "quoi" && draft.category && activitiesForCategory(draft.category).length > 2 && (
            <div className="mt-4" data-testid="outing-activity">
              <p className="m-0 mb-2 text-[16px] text-foreground/75">Plus précisément, si vous voulez</p>
              <div className="flex flex-wrap gap-2">
                {activitiesForCategory(draft.category).filter((a) => a !== "autre").map((a) => <button key={a} type="button" aria-pressed={draft.activity === a} className={pbChip(draft.activity === a)} onClick={() => patch({ activity: draft.activity === a ? "" : a, activityNote: "" })}>{OUTING_ACTIVITY_LABELS[a]}</button>)}
              </div>
            </div>
          )}
        </PbField>
      )}
    </>
  );

  if (step === "depart") {
    return (
      <PublishShell {...shell} peek={undefined} title="Vous avez déjà un jour en tête ?" actions={null}>
        <div className="pb-row">
          <button type="button" onClick={() => go("quoi")}>
            <img src="/cles/cartes/calendrier.webp" alt="" />
            <span><b className="block font-heading text-[22px] font-semibold leading-tight">Oui, et j'invite</b><span className="mt-1 block text-[17px] leading-snug text-foreground/75">Un jour, une heure, un endroit. Les autres vous rejoignent.</span></span>
          </button>
          <button type="button" onClick={() => go("envie")}>
            <img src={IDEA_ART.marcheurs} alt="" />
            <span><b className="block font-heading text-[22px] font-semibold leading-tight">Pas encore, j'ai juste envie</b><span className="mt-1 block text-[17px] leading-snug text-foreground/75">Vous dites quoi et quel mois. À partir de deux, le groupe se forme et choisit son jour.</span></span>
          </button>
        </div>
      </PublishShell>
    );
  }

  if (step === "note" && wish?.ok) {
    const formed = wish.state === "opened" || wish.state === "joined";
    const dated = wish.state === "dated" && !!wish.outing_slug && !!wish.starts_at;
    return (
      <PublishShell {...shell} title={dated ? "Une sortie est déjà prévue" : formed ? "Le groupe est formé" : "C'est noté. Une chaise vous attend."}
        lead={dated ? `${outingDateLabel(wish.starts_at!)}. Rendez-vous : ${wish.meeting}.` : formed ? "D'autres ont la même envie. Il reste à choisir un jour ensemble." : "Dès qu'une deuxième personne a la même envie, le groupe se forme et une notification vous attend."}
        actions={<><Button asChild size="lg" className="h-[54px] text-lg"><Link to={dated ? outingPath(wish.outing_slug!) : wish.slug ? `/perron/${wish.slug}` : "/sorties"}>{dated ? "Voir la sortie" : formed ? "Entrer dans le groupe" : "Voir mon envie"}</Link></Button><Link to="/dashboard" className={PB_LINK}>Retour à l'accueil</Link></>}>
        {null}
      </PublishShell>
    );
  }

  if (step === "envie") {
    return (
      <PublishShell {...shell} title="De quoi avez-vous envie ?"
        actions={<><Button type="button" size="lg" className="h-[54px] text-lg" disabled={wishing} aria-busy={wishing || undefined} onClick={() => void sayWish()}>J'en ai envie</Button><button type="button" className={PB_LINK} onClick={() => go("quoi")}>Finalement, j'ai un jour</button></>}>
        {chooser}
        <PbField label="Plutôt en">
          <div className="flex flex-wrap gap-2">{months.map((m) => <button key={m} type="button" aria-pressed={month === m} className={pbChip(month === m)} onClick={() => setMonth(m)}>{capital(monthName(m))}</button>)}</div>
        </PbField>
        <p className="m-0 text-[17px] text-foreground/75">Votre envie reste privée tant que personne d'autre ne la partage. À partir de deux, le groupe se forme.</p>
        {wish && !wish.ok && <p role="alert" className="m-0 text-[17px] font-medium text-destructive">{refusalText(wish.reason)} {wish.reason === "no_place" && <Link to="/profile?focus=postal_code" className={PB_LINK}>Ajouter ma commune</Link>}</p>}
      </PublishShell>
    );
  }

  const forward = (label = "Continuer") => <Button type="button" size="lg" className="h-[54px] text-lg" onClick={next}>{label}</Button>;

  if (step === "quoi") {
    return (
      <PublishShell {...shell} title="On fait quoi ?" lead={matched > 0 ? "Des idées de saison. Les premières suivent vos goûts." : "Des idées de saison, à prendre telles quelles ou à changer."} actions={forward()}>
        {chooser}
      </PublishShell>
    );
  }

  if (step === "rdv") {
    const dayChip = days.some((d) => d.value === draft.date);
    const hours = [...new Set([...(idea ? [idea.time] : []), ...OUTING_HOUR_CHIPS.map((h) => h.value)])].sort();
    const hourChip = hours.includes(draft.time);
    const showDay = otherDay || (!!draft.date && !dayChip);
    const showHour = otherTime || (!!draft.time && !hourChip);
    return (
      <PublishShell {...shell} title="On se retrouve où, et quand ?" lead={p.again ? OUTING_COPY.reproposeIntro : undefined} actions={forward()}>
        <PbField label="Le jour" id="outing-date" error={err.date}>
          <div className="flex flex-wrap gap-2">
            {days.map((d) => <button key={d.value} type="button" aria-pressed={!showDay && draft.date === d.value} className={pbChip(!showDay && draft.date === d.value)} onClick={() => { setOtherDay(false); patch({ date: d.value }); }}>{d.label}</button>)}
            <button type="button" aria-pressed={showDay} className={pbChip(showDay)} onClick={() => { setOtherDay(true); if (dayChip) patch({ date: "" }); }}>Un autre jour</button>
          </div>
          {showDay && <Input type="date" aria-label="Le jour" min={today} value={draft.date} onChange={(e) => patch({ date: e.target.value })} className="mt-3 h-[52px] max-w-[260px] bg-card text-[17px] md:text-[17px]" />}
        </PbField>
        <PbField label="L'heure" id="outing-time" error={err.time}>
          <div className="flex flex-wrap gap-2">
            {hours.map((h) => <button key={h} type="button" aria-pressed={!showHour && draft.time === h} className={pbChip(!showHour && draft.time === h)} onClick={() => { setOtherTime(false); patch({ time: h }); }}>{hourLabel(h)}</button>)}
            <button type="button" aria-pressed={showHour} className={pbChip(showHour)} onClick={() => { setOtherTime(true); if (hourChip) patch({ time: "" }); }}>Une autre heure</button>
          </div>
          {showHour && <Input type="time" aria-label="L'heure" value={draft.time} onChange={(e) => patch({ time: e.target.value })} className="mt-3 h-[52px] max-w-[180px] bg-card text-[17px] md:text-[17px]" />}
        </PbField>
        {/^0[5-7]:/.test(draft.time) && <AlmaSays>{hourLabel(draft.time)} du matin. Les vrais se reconnaîtront.</AlmaSays>}
        <PbField label="L'endroit" id="outing-placeKind" error={err.placeKind}>
          <div className="flex flex-wrap gap-2">
            {OUTING_PLACE_KINDS.map((k) => <button key={k.value} type="button" aria-pressed={draft.placeKind === k.value} className={pbChip(draft.placeKind === k.value)} onClick={() => patch({ placeKind: k.value })}>{k.label}</button>)}
          </div>
          {idea && !idea.home && draft.placeKind === "public" && !draft.placeLabel && <p className="m-0 mt-2 text-[16px] text-foreground/75">Une piste : {idea.spot.charAt(0).toLowerCase() + idea.spot.slice(1)}.</p>}
          {draft.placeKind === "public" && <div className="mt-4"><OutingPlaceField draft={draft} home={p.home} error={err.placeLabel} cityError={err.city} onChange={patch} /></div>}
          {draft.placeKind === "home" && (
            <div className="mt-4 flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[16px] font-medium">Votre quartier<Input id="outing-placeLabel" value={draft.placeLabel} maxLength={120} placeholder="Saint-Just" onChange={(e) => patch({ placeLabel: e.target.value })} className="mt-1.5 h-[52px] bg-card text-[17px] md:text-[17px]" /></label>
                <label className="text-[16px] font-medium">Votre commune<Input id="outing-city" value={draft.city} autoComplete="address-level2" onChange={(e) => patch({ city: e.target.value })} className="mt-1.5 h-[52px] bg-card text-[17px] md:text-[17px]" /></label>
              </div>
              {err.city && <p role="alert" className="m-0 text-[16px] font-medium text-destructive">{err.city}</p>}
              <p className="m-0 text-[16px] text-foreground/75">Seul votre quartier s'affiche. Vous donnez l'adresse par message aux inscrits.</p>
            </div>
          )}
          {draft.placeKind === "online" && <p className="m-0 mt-3 text-[16px] text-foreground/75">Vous envoyez le lien par message aux inscrits.</p>}
          {draft.placeKind && draft.placeKind !== "online" && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Cadre">
              {([["outdoor", "Dehors"], ["indoor", "À l'intérieur"]] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={draft.setting === v} className={pbChip(draft.setting === v)} onClick={() => patch({ setting: draft.setting === v ? "" : v })}>{l}</button>)}
            </div>
          )}
        </PbField>
        <PbField label="La durée">
          <div className="flex flex-wrap gap-2">{DURATIONS.map((d) => <button key={d} type="button" aria-pressed={extras.duration === d} className={pbChip(extras.duration === d)} onClick={() => setExtras((x) => ({ ...x, duration: x.duration === d ? "" : d }))}>{d}</button>)}</div>
        </PbField>
        {outdoor && draft.placeKind !== "online" && (
          <PbField label="S'il pleut">
            <div className="flex flex-wrap gap-2">{RAIN.map((r) => <button key={r} type="button" aria-pressed={extras.rain === r} className={pbChip(extras.rain === r)} onClick={() => setExtras((x) => ({ ...x, rain: x.rain === r ? "" : r }))}>{r}</button>)}</div>
          </PbField>
        )}
        {outdoor && extras.rain === "On y va quand même" && <AlmaSays>Noté. Les photos seront meilleures.</AlmaSays>}
      </PublishShell>
    );
  }

  if (step === "qui") {
    return (
      <PublishShell {...shell} title="Combien de chaises ?" actions={forward()}>
        <PbField label="Les places" id="outing-capacity" error={err.capacity}>
          <PbCounter label="Personnes en tout, vous compris" value={draft.capacity} min={OUTING_CAPACITY_MIN} max={OUTING_CAPACITY_MAX} onChange={(n) => patch({ capacity: n, reserved: Math.min(draft.reserved, n - 1) })} />
          <PbCounter label="Déjà de la partie, vous compris" value={draft.reserved} min={1} max={draft.capacity - 1} onChange={(n) => patch({ reserved: n })} />
          <p className="m-0 mt-2 text-[17px] font-semibold text-primary" data-testid="outing-open-seats">{free > 1 ? `${free} places à prendre` : "Une place à prendre"}</p>
        </PbField>
        {draft.capacity === 2 ? <AlmaSays>À deux, c'est déjà une sortie.</AlmaSays> : draft.capacity >= 10 ? <AlmaSays>À dix et plus, prévoyez une voix qui porte.</AlmaSays> : null}
        <PbField label="Qui peut venir ?">
          <div className="flex flex-wrap gap-2">{followChoices(outdoor).map((v) => <button key={v} type="button" aria-pressed={extras.follow.includes(v)} className={pbChip(extras.follow.includes(v))} onClick={() => flip(v)}>{v}</button>)}</div>
        </PbField>
        {draft.placeKind !== "online" && (
          <PbField label="On vous reconnaît à quoi ?" hint="(facultatif)">
            <Input value={extras.sign} maxLength={60} aria-label="Votre signe de reconnaissance" placeholder="Un bonnet jaune" onChange={(e) => setExtras((x) => ({ ...x, sign: e.target.value }))} className="h-[52px] bg-card text-[17px] md:text-[17px]" />
            <div className="mt-2.5 flex flex-wrap gap-2">{SIGNS.map((v) => <button key={v} type="button" aria-pressed={extras.sign === v} className={pbChip(extras.sign === v)} onClick={() => setExtras((x) => ({ ...x, sign: x.sign === v ? "" : v }))}>{v}</button>)}</div>
          </PbField>
        )}
        <PbField label="Chacun apporte" hint="(facultatif)">
          <Input value={extras.bring} maxLength={80} aria-label="Ce que chacun apporte" placeholder="un pique-nique" onChange={(e) => setExtras((x) => ({ ...x, bring: e.target.value }))} className="h-[52px] bg-card text-[17px] md:text-[17px]" />
        </PbField>
        <PbField label="Des frais à partager ?" id="outing-fee" error={err.fee}>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={draft.free} className={pbChip(draft.free)} onClick={() => patch({ free: true })}>Aucun</button>
            <button type="button" aria-pressed={!draft.free} className={pbChip(!draft.free)} onClick={() => patch({ free: false })}>Un montant par personne</button>
          </div>
          {!draft.free && <>
            <label className="mt-3 flex items-center gap-2 text-[17px]"><Input value={draft.fee} inputMode="decimal" aria-label="Montant par personne, en euros" placeholder="3" onChange={(e) => patch({ fee: e.target.value })} className="h-[52px] w-28 bg-card text-[17px] md:text-[17px]" />€ par personne</label>
            <p className="m-0 mt-2 text-[16px] text-foreground/75">Pour une location, des boissons, l'essence. Chacun règle sur place.</p>
          </>}
        </PbField>
      </PublishShell>
    );
  }

  return (
    <PublishShell {...shell} peek={undefined} title="Votre invitation"
      actions={<><Button type="button" size="lg" className="h-[54px] text-lg" disabled={p.submitting} aria-busy={p.submitting || undefined} onClick={publish}>{p.submitting ? "Enregistrement…" : "Inviter"}</Button><span className="text-[16px] text-foreground/75">Vous pouvez la modifier ou l'annuler ensuite.</span></>}>
      <div className="pb-inline">{paper}</div>
      <PbField label="Le titre" error={err.title}>
        <Input id="outing-title" value={draft.title} maxLength={OUTING_TITLE_MAX} aria-label="Le titre" onChange={(e) => patch({ title: e.target.value })} className="h-[52px] bg-card text-[17px] md:text-[17px]" />
      </PbField>
      <PbField label="Vos mots" error={err.description}>
        <Textarea id="outing-description" value={draft.description} maxLength={OUTING_DESCRIPTION_MAX - 400} rows={3} aria-label="Vos mots" placeholder="Ce qui donne envie de venir." onChange={(e) => patch({ description: e.target.value })} className="bg-card text-[17px] md:text-[17px]" />
      </PbField>
      <AlmaSays>{draft.reserved === 1 ? "Une chaise est déjà prise, c'est la vôtre." : ""}</AlmaSays>
      <div className="flex flex-wrap gap-x-6">
        <button type="button" className={PB_LINK} onClick={() => go("quoi")}>Changer l'idée</button>
        <button type="button" className={PB_LINK} onClick={() => go("rdv")}>Le rendez-vous</button>
        <button type="button" className={PB_LINK} onClick={() => go("qui")}>Les places</button>
      </div>
      {p.nearby && (
        <div className="rounded-2xl bg-pastel-sage px-5 py-4 text-pastel-sage-ink" data-testid="outing-nearby">
          <p className="m-0 text-[17px]">{p.nearby.dense ? <><b className="font-heading text-[22px] font-semibold">{p.nearby.figure}</b> {p.nearby.title}</> : <b className="font-semibold">{p.nearby.title}.</b>}</p>
          <p className="m-0 mt-1 text-[16px]">{p.nearby.body}</p>
        </div>
      )}
      <div className="flex flex-col gap-3 text-[16px] leading-relaxed">
        <p className="m-0 text-foreground/75">{OUTING_COPY.rules}</p>
        <label className="flex min-h-11 items-start gap-3"><Checkbox checked={draft.agendaConsent} onCheckedChange={(v) => patch({ agendaConsent: v === true })} className="mt-0.5 h-6 w-6" /><span>{OUTING_COPY.agenda}</span></label>
      </div>
    </PublishShell>
  );
}

