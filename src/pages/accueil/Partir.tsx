/**
 * Lot ACC1 : « Vous partez bientôt ? ». Le logement et les animaux, puis les dates pour qui les connaît,
 * sinon une période et un rappel. L'annonce se relit et se publie dans le formulaire rapide existant.
 */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { ART, AccueilShell, ChipQuestion, MainButton, OfferRow, SaveFailed, TextButton, trackAccueil, useAccueilViewed } from "@/components/accueil/AccueilUI";
import LoadFailed from "@/components/shared/LoadFailed";
import { invalidateMyOnboardingStatus } from "@/lib/myProfile";
import { PERIOD_LABEL, upcomingPeriods, type ArrivalPeriod } from "@/lib/arrival";
import { callMaPeriode } from "@/lib/ownerDeparture";
import { proposeExpressTexts } from "@/lib/sitExpress";
import { HOME_PETS, HOME_PLACES, HOME_TYPES, datesOk, expressUrl, loadHome, rangeFr, saveHome, type HomeInfo, type HomePet, type HomeType } from "@/lib/welcomeSit";
import { loadWelcome, saveAnswers, type HomeWhenAway, type WelcomeState } from "@/lib/welcomeData";
import { Questions } from "./Questions";

type Stage = "depart" | "absence" | "questions" | "maison" | "dates" | "periode" | "note";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

const Partir = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>("depart");
  const [after, setAfter] = useState<"dates" | "periode">("dates");
  const [me, setMe] = useState<WelcomeState | null>(null);
  const [home, setHome] = useState<HomeInfo | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [type, setType] = useState<HomeType | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [pets, setPets] = useState<{ species: HomePet; name: string }[]>([]);
  const [away, setAway] = useState<HomeWhenAway | null>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [period, setPeriod] = useState<ArrivalPeriod | "plus_tard" | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tried, setTried] = useState(false);

  const load = () => {
    if (!user) return;
    setLoadError(false);
    Promise.all([loadWelcome(user.id), loadHome(user.id)]).then(([w, h]) => {
      setMe(w); setHome(h); setAway(w.homeWhenAway); setType((h.type as HomeType | null) ?? null); setPlace(h.place);
      setPets(h.pets.filter((p) => HOME_PETS.some((x) => x.value === p.species)).map((p) => ({ species: p.species as HomePet, name: p.name })));
    }).catch(() => setLoadError(true));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user?.id]);
  useAccueilViewed(`partir-${stage}`, !!home);
  // Une période presque finie ne laisse plus le temps de trouver un gardien : deux semaines d'avance au moins.
  const periods = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + 14); return upcomingPeriods(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }, []);

  if (!user) return null;
  if (loadError) return <AccueilShell step="partir" title="Faire garder"><LoadFailed what="votre logement" onRetry={load} /></AccueilShell>;
  if (!home || !me) return <main className="acc" aria-busy="true" />;

  const move = (from: Stage, to: Stage, extra?: Record<string, unknown>) => { trackAccueil("completed", `partir-${from}`, extra); setFailed(false); setTried(false); setStage(to); };
  const guarded = async (write: () => Promise<void>) => {
    if (busy) return;
    setBusy(true); setFailed(false);
    try { await write(); } catch { setFailed(true); } finally { setBusy(false); }
  };
  const texts = proposeExpressTexts({ period: "plus_tard", pets, city: me.city, seed: null });
  const good = datesOk(start, end, today());
  const preview = (always = false) => (
    <aside className={always ? "mt-7 lg:mt-0" : "acc-side"} aria-hidden="true">
      <p className="acc-over mb-3">Votre annonce s'écrit avec vous</p>
      <div className="acc-sheet !p-[22px]"><div className="flex h-[130px] w-full items-center justify-center rounded-2xl font-semibold lg:h-[220px]" style={{ background: "#E6EFE9", color: "var(--acc-deep)" }}>Une photo de chez vous</div>
        <p className="acc-serif mt-4 text-[23px] font-semibold leading-tight lg:text-[28px]">{texts.title}</p>
        <p className="mt-1 font-semibold">{good ? `${rangeFr(start, end).replace(/^d/, "D")}` : "Vos dates bientôt"}</p>
        <p className="mt-2">{texts.sitterExpectations}</p></div>
    </aside>
  );

  if (stage === "questions") return <Questions kind="proprietaire" onBack={() => setStage("absence")} />;

  if (stage === "depart") return (
    <AccueilShell step="partir-depart" title="Vous partez bientôt ?" onBack={() => navigate(-1)}>
      <div className="acc-two" data-art="left">
        <img src={ART.calendrier()} alt="" aria-hidden="true" className="acc-art order-2 mx-auto mt-3 h-[200px] w-full lg:order-none lg:h-[380px]" />
        <div className="contents lg:block"><h1 className="text-center lg:text-left">Vous partez bientôt&nbsp;?</h1>
          <div className="order-3 mt-5">
            <OfferRow art={ART.chalet()} title="Oui, je connais mes dates" text="On prépare votre annonce ensemble" onClick={() => { setAfter("dates"); move("depart", "maison", { choice: "dates" }); }} />
            <OfferRow art={ART.depart()} title="Oui, à peu près" text="Un rappel au bon moment" onClick={() => { setAfter("periode"); move("depart", "maison", { choice: "periode" }); }} />
            <OfferRow art={ART.clesPetit} title="Je veux d'abord comprendre" text="Une absence, racontée en vrai" onClick={() => move("depart", "absence", { choice: "comprendre" })} />
            <div className="acc-rule" />
          </div></div>
      </div>
    </AccueilShell>
  );

  if (stage === "absence") return (
    <AccueilShell step="partir-absence" title="Votre absence, en vrai" onBack={() => setStage("depart")} centerFoot
      foot={<><MainButton onClick={() => move("absence", "depart")}>J'y vois plus clair</MainButton><TextButton onClick={() => setStage("questions")}>J'ai une question</TextButton></>}>
      <h1 className="lg:text-center">Votre absence, en vrai</h1>
      <p className="acc-lead mt-2 lg:text-center">Votre maison reste habitée, par une personne que vous avez choisie.</p>
      <ul className="mt-4 lg:mt-8 lg:grid lg:grid-cols-4 lg:gap-9">{[
        { art: ART.lettre(), title: "On vous écrit", text: "Des gardiens se présentent. Vous lisez, vous vous appelez, vous choisissez." },
        { art: ART.clesPetit, title: "Vous confiez les clés", text: "Vous montrez la maison et les habitudes de vos animaux." },
        { art: ART.balade(), title: "La vie continue", text: "Vos animaux restent chez eux, et vous recevez des nouvelles." },
        { art: ART.arrivee(), title: "Vous rentrez", text: "La maison a vécu. Chacun laisse un avis à l'autre." },
      ].map((c) => (<li key={c.title} className="flex items-center gap-4 py-2 lg:block"><img src={c.art} alt="" aria-hidden="true" className="acc-art h-[74px] w-[78px] flex-none lg:h-[180px] lg:w-full" /><div><h2 className="acc-serif text-[19px] font-semibold lg:mt-3 lg:text-2xl">{c.title}</h2><p style={{ color: "var(--acc-mut)" }}>{c.text}</p></div></li>))}</ul>
    </AccueilShell>
  );

  if (stage === "maison") {
    const has = (s: HomePet) => pets.some((p) => p.species === s);
    const kinds = pets.map((p) => p.species as string);
    const toggle = (v: string) => {
      const s = v as HomePet;
      if (!known(s)) setPets(has(s) ? pets.filter((p) => p.species !== s) : [...pets, { species: s, name: "" }]);
    };
    const known = (s: HomePet) => home.pets.some((p) => p.species === s);
    const save = () => {
      setTried(true);
      if (!type) return;
      void guarded(async () => {
        const propertyId = await saveHome(user.id, me.role, home, { type, place, pets });
        const added = pets.filter((p) => !known(p.species));
        setHome({ propertyId, type, place, pets: [...home.pets, ...added] });
        if (me.role === "sitter") { setMe({ ...me, role: "both" }); void Promise.resolve(refreshProfile?.()).catch(() => {}); }
        await invalidateMyOnboardingStatus(user.id);
        if (away && away !== me.homeWhenAway) setMe({ ...me, homeWhenAway: away, answeredAt: await saveAnswers(user.id, me.answeredAt, { home_when_away: away }) });
        move("maison", after, { pets: pets.length });
      });
    };
    return (
      <AccueilShell step="partir-maison" title="Chez vous" onBack={() => setStage("depart")} right="1 sur 2" foot={<MainButton busy={busy} onClick={save}>{after === "dates" ? "Choisir mes dates" : "Continuer"}</MainButton>}>
        <div className="acc-two !items-start"><div>
          <h1>Chez vous, c'est comment&nbsp;?</h1>
          <ChipQuestion id="type" label="Vous vivez dans" options={HOME_TYPES} value={type ? [type] : []} onPick={(v) => setType(v as HomeType)} />
          {tried && !type && <p role="alert" className="mt-1 text-destructive">Choisissez ce qui ressemble le plus à chez vous.</p>}
          <ChipQuestion id="cadre" label="Où cela se trouve" options={HOME_PLACES} value={place ? [place] : []} onPick={(v) => setPlace(place === v ? null : v)} />
          <ChipQuestion id="animaux" label="Qui vit avec vous ?" multiple options={HOME_PETS} value={kinds} onPick={toggle} />
          {pets.map((p) => known(p.species) ? null : (
            <label key={p.species} className="acc-field mt-4">{HOME_PETS.find((h) => h.value === p.species)!.ask}<input type="text" maxLength={40} value={p.name} onChange={(e) => setPets(pets.map((x) => (x.species === p.species ? { ...x, name: e.target.value } : x)))} /></label>))}
          <ChipQuestion id="vide" label="Quand vous partez, chez vous" options={[{ value: "vide", label: "Personne ne reste" }, { value: "quelquun", label: "Quelqu'un reste" }, { value: "depend", label: "Ça dépend" }]} value={away ? [away] : []} onPick={(v) => setAway(v as HomeWhenAway)} />
          <p className="mt-2 text-[15px]" style={{ color: "var(--acc-mut)" }}>Cette dernière réponse reste entre vous et nous.</p>
          <SaveFailed show={failed} />
        </div>{preview()}</div>
      </AccueilShell>
    );
  }

  if (stage === "dates") return (
    <AccueilShell step="partir-dates" title="Quand partez-vous ?" onBack={() => setStage("maison")} right="2 sur 2"
      foot={<><MainButton onClick={() => { setTried(true); if (!good) return; trackAccueil("completed", "partir-dates"); navigate(expressUrl(start, end)); }}>Relire mon annonce</MainButton><TextButton onClick={() => setStage("periode")}>Je ne les connais pas encore</TextButton></>}>
      <div className="acc-two !items-start"><div>
        <h1>Quand partez-vous&nbsp;?</h1>
        <p className="acc-lead mt-2">Votre annonce est écrite. Vous la relisez, puis vous la publiez.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="acc-field min-w-0">Départ<input type="date" min={today()} value={start} onChange={(e) => { setStart(e.target.value); if (end && e.target.value >= end) setEnd(""); }} /></label>
          <label className="acc-field min-w-0">Retour<input type="date" min={start || today()} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        </div>
        {tried && !good && <p role="alert" className="mt-2 text-destructive">Choisissez un départ à venir, puis un retour après ce jour.</p>}
        <p className="mt-4" style={{ color: "var(--acc-mut)" }}>Locataire ? Demandez l'accord écrit de votre bailleur.</p>
      </div>{preview(true)}</div>
    </AccueilShell>
  );

  if (stage === "periode") return (
    <AccueilShell step="partir-periode" title="Vers quelle période ?" onBack={() => setStage("maison")} right="2 sur 2" centerFoot
      foot={<MainButton busy={busy} disabled={!period} onClick={() => guarded(async () => { const r = await callMaPeriode({ mode: "save", period: period! }); if (!r?.ok) throw new Error("rappel"); move("periode", "note", { period }); })}>Me le rappeler</MainButton>}>
      <div className="text-center"><img src={ART.calendrier()} alt="" aria-hidden="true" className="acc-art mx-auto h-[220px] lg:h-[280px]" />
        <h1 className="mt-4">Vers quelle période, à peu près&nbsp;?</h1>
        <div role="radiogroup" aria-label="Période" className="acc-chips mt-5 justify-center">
          {[...periods.map((p) => ({ value: p as string, label: PERIOD_LABEL[p] })), { value: "plus_tard", label: "Plus tard" }].map((o) => (
            <button key={o.value} type="button" role="radio" aria-checked={period === o.value} className="acc-chip" onClick={() => setPeriod(o.value as ArrivalPeriod)}>{o.label}</button>))}
        </div>
        <p className="acc-lead mx-auto mt-5 max-w-[560px]">Votre maison et vos animaux sont enregistrés. Le moment venu, il restera les dates à choisir.</p>
        <SaveFailed show={failed} /></div>
    </AccueilShell>
  );

  return (
    <AccueilShell step="partir-note" title="C'est noté" centerFoot foot={<MainButton onClick={() => navigate("/dashboard")}>Entrer dans mon espace</MainButton>}>
      <div className="text-center"><img src={ART.lettre()} alt="" aria-hidden="true" className="acc-art mx-auto h-[220px] lg:h-[280px]" /><h1 className="mt-4">C'est noté</h1>
        <p className="acc-lead mx-auto mt-3 max-w-[560px]">Dès que vous avez vos dates, votre annonce est prête à partir.</p></div>
    </AccueilShell>
  );
};
export default Partir;
