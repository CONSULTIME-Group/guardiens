/**
 * Lot DEP4 (16/12/2026) : « Racontez la journée », juste après la publication.
 * Téléphone : trois écrans au plus (animaux, maison, pendant la garde), seuls
 * ceux qui ont une question. Ordinateur : une page, l'annonce en direct à
 * droite. Aucune question n'est reposée quand sa réponse est connue ; sans
 * question, la page passe directement à la suite (paramètre next).
 * Lot BAL2 (22/12/2026) : une annonce avec chien commence par « La balade
 * préférée de … », enregistrée dès qu'on avance ; laissée vide, elle se passe.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate, useParams, useSearchParams } from "@/lib/router-compat";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics";
import { pinceauProps } from "@/lib/lookPreview";
import { formatFirstName } from "@/lib/formatFirstName";
import { PET_SPECIES_LABELS } from "@/lib/petLabels";
import {
  ACTIVITY_CHOICES, ALONE_CHOICES, CAR_CHOICES, CARE_CHOICES, ENVIRONMENTS, HANDOVER_CHOICES, MEAL_CHOICES,
  PLACE_EQUIPMENTS, TASK_CHOICES, WALK_CHOICES,
  answeredCount, answeredLine, composeHouseLine, composeRoutine, emptyAnswers, planStory,
  type StoryAnswers, type StoryPet, type StoryPlan,
} from "@/lib/sitStory";
import type { EnvKey } from "@/lib/environments";
import { startsWithVowelSound } from "@/lib/cityGrammar";
import DogWalkQuestion, { DogWalkMap, dogWalkEmpty } from "@/components/walks/DogWalkQuestion";
import { fetchWalkGuides, fetchWalkHome, guideForHome } from "@/lib/walkGuide";
import { EMPTY_DOG_WALK, dogWalkErrors, dogWalkPayload, fetchPropertyWalk, saveDogWalk, walkDurationLabel, walkErrorMessage, type DogWalkDraft, type DogWalkError } from "@/lib/walks";
import spotChien from "@/assets/missions/spot-chien-480.webp";

/** Suite après l'écran : seulement un chemin interne. */
export function storyNext(raw: string | null, sitId: string): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : `/sits/${sitId}`;
}

type Loaded = {
  sitId: string;
  title: string;
  dailyRoutine: string;
  plan: StoryPlan;
  propertyId: string;
  city: string;
};

const SCREEN_TITLES: Record<StoryPlan["screens"][number], string> = {
  balade: "la balade",
  animaux: "les animaux",
  maison: "la maison",
  garde: "pendant la garde",
};

function Chip({ on, onClick, children, testId }: { on: boolean; onClick: () => void; children: ReactNode; testId?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      data-testid={testId}
      onClick={onClick}
      className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-left text-[15px] font-medium leading-tight transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`}
    >
      {children}
    </button>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[15px] font-semibold text-foreground/85">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Block({ title, hint, children, testId }: { title: string; hint?: string; children: ReactNode; testId?: string }) {
  return (
    <section data-testid={testId} className="space-y-3 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-[20px] leading-tight text-foreground">{title}</h2>
      {hint && <p className="text-[14px] text-muted-foreground">{hint}</p>}
      {children}
    </section>
  );
}

function Known({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[14px] font-semibold text-primary">
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" aria-hidden /></span>
      {children}
    </p>
  );
}

/** « d'Oslo », « de Rex et Resa ». */
const ofNames = (names: string) => `${startsWithVowelSound(names) ? "d'" : "de "}${names}`;

const SitStory = () => {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const next = storyNext(params.get("next"), id);
  const [data, setData] = useState<Loaded | null>(null);
  const [answers, setAnswers] = useState<StoryAnswers | null>(null);
  const [screen, setScreen] = useState(0);
  const [editing, setEditing] = useState(false);
  const [edited, setEdited] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [walk, setWalk] = useState<DogWalkDraft>({ ...EMPTY_DOG_WALK });
  const [walkErrors, setWalkErrors] = useState<DogWalkError[]>([]);
  const [walkServerError, setWalkServerError] = useState<string | null>(null);
  const [walkSaved, setWalkSaved] = useState(false);
  const [guideCity, setGuideCity] = useState<string | null>(null);
  const seenRef = useRef(false);
  // DEP4b : écran de tâche, sans barre du bas (même règle que l'express).
  useHideBottomNav(true);
  useEffect(() => {
    const prev = document.title;
    document.title = "Racontez la journée | Guardiens";
    return () => { document.title = prev; };
  }, []);

  useEffect(() => {
    if (!user || !id) return;
    let alive = true;
    (async () => {
      try {
        const { data: sit } = await supabase
          .from("sits")
          .select("id, user_id, title, daily_routine, environments, property_id, city")
          .eq("id", id)
          .maybeSingle();
        if (!sit || sit.user_id !== user.id) { if (alive) navigate(next, { replace: true }); return; }
        const [{ data: property }, { data: pets }, { data: owner }] = await Promise.all([
          supabase.from("properties").select("id, environment, equipments, car_required_answered_at").eq("id", sit.property_id).maybeSingle(),
          supabase.from("pets").select("id, name, species, alone_duration, walk_duration, activity_level, medication, special_needs").eq("property_id", sit.property_id).order("name"),
          supabase.from("owner_profiles").select("environments, handover_preference").eq("user_id", user.id).maybeSingle(),
        ]);
        const hasDog = ((pets ?? []) as StoryPet[]).some((p) => p.species === "dog");
        // La commune du départ : celle de l'annonce, sinon celle du profil. Une lecture muette laisse la question de côté.
        const [home, known] = hasDog
          ? await Promise.all([
              fetchWalkHome(user.id).catch(() => null),
              fetchPropertyWalk(sit.property_id).then((w) => !!w, () => true),
            ])
          : [null, true];
        const city = ((sit as any).city ?? home?.city ?? "").trim();
        const plan = planStory({
          dogWalkKnown: known || !city,
          pets: (pets ?? []) as StoryPet[],
          dailyRoutine: sit.daily_routine,
          sitEnvironments: sit.environments,
          ownerEnvironments: (owner as any)?.environments ?? null,
          propertyEnvironment: (property as any)?.environment ?? null,
          equipments: (property as any)?.equipments ?? null,
          carAnswered: !!(property as any)?.car_required_answered_at,
          handover: (owner as any)?.handover_preference ?? null,
        });
        if (!alive) return;
        if (plan.count === 0) { navigate(next, { replace: true }); return; }
        setData({ sitId: sit.id, title: sit.title, dailyRoutine: sit.daily_routine ?? "", plan, propertyId: sit.property_id, city });
        if (plan.dogWalk) {
          void fetchWalkGuides().then((guides) => {
            if (alive) setGuideCity(guideForHome(guides, { city, latitude: home?.latitude ?? null, longitude: home?.longitude ?? null })?.city ?? null);
          }, () => undefined);
        }
        setAnswers(emptyAnswers(plan));
      } catch {
        if (alive) navigate(next, { replace: true });
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, id]);

  useEffect(() => {
    if (!data || seenRef.current) return;
    seenRef.current = true;
    void trackEvent("sit_story_seen", { source: "sit_story", metadata: { sit_id: data.sitId, questions: data.plan.count, screens: data.plan.screens, phone: isMobile } });
  }, [data, isMobile]);

  const routine = useMemo(() => (data && answers ? composeRoutine(data.plan, answers) : ""), [data, answers]);
  const houseLine = useMemo(() => (answers ? composeHouseLine(answers) : ""), [answers]);

  if (!data || !answers) {
    return <div className="mx-auto max-w-[640px] px-4 py-10 text-center text-muted-foreground" data-testid="sit-story-loading">Un instant…</div>;
  }
  const { plan } = data;
  const done = answeredCount(plan, answers);
  const routineText = edited ?? routine;
  const petName = (p: StoryPet) => formatFirstName(p.name) || "Votre animal";
  const allNames = plan.pets.map((q) => petName(q.pet));
  const namesLine = allNames.length <= 1 ? allNames.join("") : `${allNames.slice(0, -1).join(", ")} et ${allNames[allNames.length - 1]}`;

  const setPet = (petId: string, patch: Partial<StoryAnswers["pets"][string]>) =>
    setAnswers((a) => (a ? { ...a, pets: { ...a.pets, [petId]: { ...(a.pets[petId] ?? {}), ...patch } } } : a));
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const later = () => {
    void trackEvent("sit_story_later", { source: "sit_story", metadata: { sit_id: data.sitId, answered: done, screen } });
    navigate(next);
  };

  const dogs = plan.pets.filter((q) => q.pet.species === "dog").map((q) => petName(q.pet));
  const dogsLine = dogs.length <= 1 ? dogs.join("") : `${dogs.slice(0, -1).join(", ")} et ${dogs[dogs.length - 1]}`;
  const walkTitle = `La balade préférée ${ofNames(dogsLine)}`;
  const patchWalk = (patch: Partial<DogWalkDraft>) => { setWalk((w) => ({ ...w, ...patch })); setWalkErrors([]); setWalkServerError(null); setWalkSaved(false); };

  /** Vrai quand on peut avancer : balade vide, déjà enregistrée, ou enregistrée à l'instant. */
  const saveWalk = async (): Promise<boolean> => {
    if (!plan.dogWalk || walkSaved || dogWalkEmpty(walk)) return true;
    const found = dogWalkErrors(walk);
    setWalkErrors(found);
    if (found.length) {
      requestAnimationFrame(() => document.querySelector('[data-testid="story-dog-walk"] [aria-invalid="true"]')?.scrollIntoView?.({ behavior: "smooth", block: "center" }));
      return false;
    }
    try {
      await saveDogWalk(data.propertyId, dogWalkPayload(walk, data.city));
      setWalkSaved(true);
      void trackEvent("dog_walk_saved", { metadata: { shared: walk.shareInGuide, start_from_guide: !!walk.startPlaceId, source: "sit_story" } });
      return true;
    } catch (e) {
      setWalkServerError(walkErrorMessage(e));
      return false;
    }
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    if (!(await saveWalk())) { setSaving(false); return; }
    const failures: string[] = [];
    const fields: string[] = [];
    const run = async (name: string, q: PromiseLike<{ error: unknown }>) => {
      const { error } = await q;
      if (error) failures.push(name); else fields.push(name);
    };
    const jobs: Promise<void>[] = [];
    for (const q of plan.pets) {
      const p = answers.pets[q.pet.id];
      if (!p) continue;
      const patch: Record<string, string> = {};
      if (q.alone && p.alone) patch.alone_duration = p.alone;
      if (q.walk && p.walk) patch.walk_duration = p.walk;
      if (q.activity && p.activity) patch.activity_level = p.activity;
      if (q.care && p.care === "traitement") patch.medication = (p.careNote ?? "").trim() || "Traitement à donner";
      if (q.care && p.care === "regime") patch.special_needs = (p.careNote ?? "").trim() || "Régime à suivre";
      if (Object.keys(patch).length) jobs.push(run("pets", supabase.from("pets").update(patch as any).eq("id", q.pet.id)));
    }
    const sitPatch: Record<string, unknown> = {};
    if ((plan.tasks || plan.meals) && routineText.trim()) sitPatch.daily_routine = routineText.trim().slice(0, 1500);
    if (plan.environments && answers.environments.length) sitPatch.environments = answers.environments;
    if (Object.keys(sitPatch).length) jobs.push(run("sit", supabase.from("sits").update(sitPatch as any).eq("id", data.sitId)));
    const propPatch: Record<string, unknown> = {};
    if (plan.equipments && answers.equipments.length) propPatch.equipments = answers.equipments;
    if (plan.car && answers.car !== undefined) { propPatch.car_required = answers.car; propPatch.car_required_answered_at = new Date().toISOString(); }
    if (Object.keys(propPatch).length) jobs.push(run("property", supabase.from("properties").update(propPatch as any).eq("id", data.propertyId)));
    const ownerPatch: Record<string, unknown> = {};
    if (plan.environments && answers.environments.length && plan.knownEnvironments.length === 0) ownerPatch.environments = answers.environments;
    if (plan.handover && answers.handover) ownerPatch.handover_preference = answers.handover;
    if (Object.keys(ownerPatch).length && user) jobs.push(run("owner", supabase.from("owner_profiles").update(ownerPatch as any).eq("user_id", user.id)));
    await Promise.all(jobs);
    void trackEvent("sit_story_saved", {
      source: "sit_story",
      metadata: { sit_id: data.sitId, answered: done, questions: plan.count, fields, failures, edited_text: edited !== null, phone: isMobile },
    });
    setSaving(false);
    if (failures.length) {
      toast({ title: "Une partie n'est pas enregistrée", description: "Votre annonce reste en ligne. Vous pourrez compléter depuis Mes annonces.", variant: "destructive" });
    } else if (fields.length) {
      toast({ title: "C'est ajouté à votre annonce", description: "Les gardiens le lisent avant de postuler." });
    }
    navigate(next);
  };

  const skipWalk = () => {
    patchWalk({ ...EMPTY_DOG_WALK });
    if (isMobile && screen < plan.screens.length - 1) { setScreen(screen + 1); window.scrollTo({ top: 0 }); }
  };
  const forward = async () => {
    if (saving) return;
    if (plan.screens[screen] === "balade") {
      setSaving(true);
      const ok = await saveWalk();
      setSaving(false);
      if (!ok) return;
    }
    setScreen(screen + 1);
    window.scrollTo({ top: 0 });
  };

  // ----- Blocs -----
  const walkBlock = plan.dogWalk && (
    <DogWalkQuestion key="walk" city={data.city} draft={walk} onChange={patchWalk} errors={walkErrors} serverError={walkServerError}
      guideCity={guideCity} showMap={isMobile} onSkip={skipWalk} />
  );
  const petBlocks = plan.pets.filter((q) => q.alone || q.walk || q.activity || q.care).map((q) => {
    const p = answers.pets[q.pet.id] ?? {};
    const species = PET_SPECIES_LABELS[q.pet.species] ?? "Animal";
    return (
      <Block key={q.pet.id} title={`${petName(q.pet)} · ${species}`} testId={`story-pet-${q.pet.id}`}>
        {q.alone && (
          <Row label="Temps de solitude, au plus">
            {ALONE_CHOICES.map((c) => <Chip key={c.value} on={p.alone === c.value} onClick={() => setPet(q.pet.id, { alone: c.value })}>{c.label}</Chip>)}
          </Row>
        )}
        {q.walk && (
          <Row label="Sa balade par jour">
            {WALK_CHOICES.map((c) => <Chip key={c.value} on={p.walk === c.value} onClick={() => setPet(q.pet.id, { walk: c.value })}>{c.label}</Chip>)}
          </Row>
        )}
        {q.activity && (
          <Row label="Son énergie">
            {ACTIVITY_CHOICES.map((c) => <Chip key={c.value} on={p.activity === c.value} onClick={() => setPet(q.pet.id, { activity: c.value })}>{c.label}</Chip>)}
          </Row>
        )}
        {q.care && (
          <Row label="Un soin particulier">
            {CARE_CHOICES.map((c) => <Chip key={c.value} on={p.care === c.value} onClick={() => setPet(q.pet.id, { care: c.value })}>{c.label}</Chip>)}
          </Row>
        )}
        {q.care && (p.care === "traitement" || p.care === "regime") && (
          <div className="space-y-1.5">
            <label htmlFor={`care-${q.pet.id}`} className="text-[14px] font-semibold text-foreground/85">
              {p.care === "traitement" ? "Son traitement, en quelques mots" : "Son régime, en quelques mots"}
            </label>
            <Input id={`care-${q.pet.id}`} maxLength={160} className="h-12 text-base" value={p.careNote ?? ""} onChange={(e) => setPet(q.pet.id, { careNote: e.target.value })} />
          </div>
        )}
      </Block>
    );
  });
  const mealsBlock = plan.meals && (
    <Block key="meals" title="Les repas" testId="story-meals">
      <div className="flex flex-wrap gap-2">
        {MEAL_CHOICES.map((m) => <Chip key={m} on={answers.meals === m} onClick={() => setAnswers({ ...answers, meals: answers.meals === m ? undefined : m })}>{m}</Chip>)}
      </div>
    </Block>
  );
  const envBlock = plan.environments && (
    <Block key="env" title="Où est la maison ?" hint="Plusieurs choix possibles. Les gardiens cherchent avec ces mots." testId="story-environments">
      {plan.knownEnvironments.length > 0 && <Known>Repris de votre profil, modifiable</Known>}
      <div className="flex flex-wrap gap-2">
        {ENVIRONMENTS.map((e) => (
          <Chip key={e.key} testId={`story-env-${e.key}`} on={answers.environments.includes(e.key)} onClick={() => setAnswers({ ...answers, environments: toggle<EnvKey>(answers.environments, e.key) })}>{e.label}</Chip>
        ))}
      </div>
    </Block>
  );
  const equipBlock = plan.equipments && (
    <Block key="equip" title="Sur place" hint="Plusieurs choix possibles" testId="story-equipments">
      <div className="flex flex-wrap gap-2">
        {PLACE_EQUIPMENTS.map((e) => <Chip key={e} on={answers.equipments.includes(e)} onClick={() => setAnswers({ ...answers, equipments: toggle(answers.equipments, e) })}>{e}</Chip>)}
      </div>
    </Block>
  );
  const carBlock = plan.car && (
    <Block key="car" title="Pour vivre la garde" testId="story-car">
      <div className="flex flex-wrap gap-2">
        {CAR_CHOICES.map((c) => <Chip key={String(c.value)} on={answers.car === c.value} onClick={() => setAnswers({ ...answers, car: c.value })}>{c.label}</Chip>)}
      </div>
    </Block>
  );
  const tasksBlock = plan.tasks && (
    <Block key="tasks" title="Pendant la garde, aussi" hint="Plusieurs choix possibles" testId="story-tasks">
      <div className="flex flex-wrap gap-2">
        {TASK_CHOICES.map((t) => <Chip key={t} on={answers.tasks.includes(t)} onClick={() => setAnswers({ ...answers, tasks: toggle<string>(answers.tasks, t) })}>{t}</Chip>)}
      </div>
    </Block>
  );
  const handoverBlock = plan.handover && (
    <Block key="handover" title="La remise des clés" hint="Vous en décidez ensemble ensuite, ceci donne une idée au gardien." testId="story-handover">
      <div className="flex flex-wrap gap-2">
        {HANDOVER_CHOICES.map((h) => <Chip key={h.value} on={answers.handover === h.value} onClick={() => setAnswers({ ...answers, handover: answers.handover === h.value ? undefined : h.value })}>{h.label}</Chip>)}
      </div>
    </Block>
  );

  const preview = (
    <section className="space-y-2 rounded-2xl bg-primary/5 p-5" data-testid="story-preview">
      <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-primary">Ce que les gardiens liront</p>
      {editing && (plan.tasks || plan.meals) ? (
        <Textarea aria-label="Texte de la journée" className="min-h-[140px] text-base" maxLength={1500} value={routineText} onChange={(e) => setEdited(e.target.value)} />
      ) : (
        <p className="text-[16px] leading-relaxed text-foreground" data-testid="story-preview-text">{routineText || "Vos réponses s'écrivent ici, au fil des touches."}</p>
      )}
      {houseLine && <p className="text-[16px] leading-relaxed text-foreground">{houseLine}</p>}
      {(plan.tasks || plan.meals) && routineText && !editing && (
        <button type="button" className="text-[15px] font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setEditing(true)}>Modifier le texte</button>
      )}
    </section>
  );

  const byScreen: Record<StoryPlan["screens"][number], ReactNode[]> = {
    balade: [walkBlock].filter(Boolean),
    animaux: [...petBlocks, mealsBlock].filter(Boolean),
    maison: [envBlock, equipBlock, carBlock].filter(Boolean),
    garde: [tasksBlock, handoverBlock].filter(Boolean),
  };
  const eyebrow = (
    <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em] text-primary">
      <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-3.5 w-3.5" aria-hidden /></span>
      Votre annonce est en ligne
    </p>
  );
  const primaryLabel = "Ajouter à mon annonce";

  if (isMobile) {
    const screens = plan.screens;
    const current = screens[Math.min(screen, screens.length - 1)];
    const last = screen >= screens.length - 1;
    const nextLabel = last ? primaryLabel : `Suivant : ${SCREEN_TITLES[screens[screen + 1]]}`;
    const heading = current === "balade" ? walkTitle : current === "animaux" ? `Racontez la journée ${ofNames(namesLine)}` : current === "maison" ? "Votre maison, en quelques touches" : "Pendant la garde";
    return (
      <div className="min-h-[100dvh] bg-background pb-32" data-testid="sit-story" data-screen={current}>
        <main className="mx-auto w-full max-w-[640px] space-y-4 px-4 pt-4">
          <div className="flex items-center justify-between gap-3">
            {eyebrow}
            <button type="button" data-testid="story-later" className="min-h-11 shrink-0 text-[15px] text-muted-foreground underline underline-offset-4" onClick={later}>Plus tard</button>
          </div>
          {screens.length > 1 && (
            <div className="space-y-1.5" aria-hidden>
              <div className="flex gap-1.5">{screens.map((s, i) => <span key={s} className={`h-[5px] flex-1 rounded ${i <= screen ? "bg-primary" : "bg-border"}`} />)}</div>
              <p className="text-[14px] text-muted-foreground">{screen + 1} sur {screens.length} · {SCREEN_TITLES[current]}</p>
            </div>
          )}
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1.5">
              <h1 className="font-heading text-[26px] leading-tight text-foreground">{heading}</h1>
              {current === "balade" && <p className="text-[16px] text-foreground/80">Son gardien saura par où commencer.</p>}
            </div>
            {current === "balade" && <img src={spotChien} alt="" className="h-24 w-24 shrink-0 object-contain" />}
          </div>
          {current === "animaux" && <p className="text-[16px] text-foreground/80">Vos réponses restent sur leur profil, pour toutes vos prochaines annonces.</p>}
          {current === "maison" && <p className="text-[16px] text-foreground/80">Les gardiens qui aiment la mer, la montagne ou la ville la trouvent plus vite.</p>}
          {byScreen[current]}
          {last && current !== "balade" && preview}
        </main>
        <footer className="fixed inset-x-0 bottom-[var(--cookie-banner-h,0px)] z-40 border-t border-border bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur" data-testid="story-footer">
          <div className="mx-auto w-full max-w-[640px] space-y-1.5">
            {done > 0 && <p className="text-center text-[13px] text-foreground/75" data-testid="story-count">{answeredLine(done)}</p>}
            <Button type="button" className="h-[50px] w-full rounded-full text-[16px]" disabled={saving} {...pinceauProps(nextLabel)}
              onClick={() => void (last ? save() : forward())}>
              {saving ? "Enregistrement…" : nextLabel}
            </Button>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background" data-testid="sit-story" data-screen="all">
      <main className="mx-auto grid w-full max-w-[1280px] grid-cols-[1fr_380px] gap-10 px-8 py-8">
        <div className="space-y-4">
          {eyebrow}
          <h1 className="font-heading text-[34px] leading-tight text-foreground">
            {plan.screens.includes("animaux") ? `Racontez la journée ${ofNames(namesLine)}` : "Racontez la garde et votre maison"}
          </h1>
          <p className="text-[17px] text-foreground/80">Vos réponses restent sur votre profil, pour toutes vos prochaines annonces.</p>
          {plan.dogWalk && (
            <section className="space-y-5 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-1">
                  <h2 className="font-heading text-[26px] leading-tight text-foreground">{walkTitle}</h2>
                  <p className="text-[16px] text-foreground/80">Son gardien saura par où commencer.</p>
                </div>
                <img src={spotChien} alt="" className="h-24 w-24 shrink-0 object-contain" />
              </div>
              {walkBlock}
            </section>
          )}
          <div className="columns-1 gap-4 lg:columns-2 [&>section]:mb-4 [&>section]:break-inside-avoid">
            {[...byScreen.animaux, ...byScreen.maison, ...byScreen.garde]}
          </div>
          <div className="flex items-center gap-6 pb-10">
            <Button type="button" className="h-[52px] w-[300px] rounded-full text-[16px]" disabled={saving} {...pinceauProps(primaryLabel)} onClick={() => void save()}>
              {saving ? "Enregistrement…" : primaryLabel}
            </Button>
            <button type="button" className="text-[16px] text-muted-foreground underline underline-offset-4" onClick={later}>Plus tard</button>
            {done > 0 && <span className="text-[15px] text-foreground/70" data-testid="story-count">{answeredLine(done)}</span>}
          </div>
        </div>
        <aside className="sticky top-6 self-start space-y-3 rounded-[22px] border border-border bg-card p-5">
          <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">Votre annonce, en direct</p>
          <p className="font-heading text-[21px] leading-tight text-foreground">{data.title}</p>
          {plan.dogWalk && walk.startLat != null && (
            <div className="space-y-2" data-testid="story-walk-preview">
              <p className="font-semibold text-foreground">{walkTitle}</p>
              <DogWalkMap draft={walk} height={170} />
              <p className="text-[15px]">Départ : <strong className="font-semibold">{walk.startLabel}</strong>{walk.durationMin ? ` · ${walkDurationLabel(walk.durationMin)}` : ""}</p>
              {walk.body.trim() && <p className="text-[15px] leading-relaxed">{walk.body.trim()}</p>}
            </div>
          )}
          {preview}
        </aside>
      </main>
    </div>
  );
};

export default SitStory;
