/**
 * Lot ACC1 (29/12/2026) : le nouvel accueil, après le compte et l'email.
 * L'esprit, ce qu'on construit et pourquoi on demande, ce qui tente, ce que l'on aime, qui et où,
 * affiner, puis une proposition. Chaque réponse s'enregistre à son écran : on peut s'arrêter et reprendre.
 * Une destination précise (candidater, publier) passe par le seul écran « Et vous ? », puis y mène.
 */
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useLocation, useNavigate, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { isExplicitNext, safeNext } from "@/lib/arrival";
import { isPostalCodeValidForCountry } from "@/lib/setupState";
import { COUNTRIES } from "@/lib/countries";
import { avatarImageUrl } from "@/lib/storageImage";
import { calendarDate } from "@/lib/calendarDate";
import { rangeFr } from "@/lib/welcomeSit";
import { markArrivalOnboardingDone } from "@/lib/arrivalOnboardingDone";
import { ART, AccueilShell, Chip, ChipQuestion, Founders, MainButton, OfferRow, SaveFailed, TextButton, WishRow, trackAccueil, useAccueilViewed } from "@/components/accueil/AccueilUI";
import { CommuneField } from "@/components/accueil/CommuneField";
import LoadFailed from "@/components/shared/LoadFailed";
import {
  TASTE_FAMILIES, TASTE_OUTINGS, TOP_TASTES, answerTaste, detailsFor, familyCount, firstOutingTaste, nextOutingSunday, tasteLabel, tasteOutingUrl, tasteSentence, toggleTaste, type TasteFamilyKey,
} from "@/lib/tastes";
import {
  ANSWERS_PATH, OUTING_DISTANCES, DREAM_PLACES, TRAVEL_MODES, cleanDreamPlace, publicWishes, firstOffer, isWelcomeStep, stepAfter, stepBefore, stepNumber, stepPath, type TravelMode, type WelcomeSit, type WelcomeStep, type WelcomeWish,
} from "@/lib/welcome";
import { loadWelcome, markWelcomeSeen, membersSharing, saveAnswers, saveInterests, saveWho, saveWishes, type WelcomeState } from "@/lib/welcomeData";

const BUILD = [
  { art: ART.portail, title: "Vous dites ce que vous aimez", text: "La rando, la cuisine, les chats, la Bretagne." },
  { art: ART.ensemble, title: "On vous rapproche", text: "De ceux qui aiment la même chose, près de chez vous ou là où vous rêvez d'aller." },
  { art: ART.marche, title: "Il se passe quelque chose", text: "Une garde, une sortie, un coup de main, et parfois une amitié." },
];
const WISHES: { key: WelcomeWish; art: () => string; title: string; text: string; effect: string }[] = [
  { key: "garder", art: ART.arrivee, title: "Garder une maison", text: "Une région à vivre, un chat pour compagnie", effect: "Les gardes ouvertes en tête, à commencer par les plus proches" },
  { key: "confier", art: () => ART.clesPetit, title: "Confier la mienne", text: "Les animaux chez eux, la maison vivante", effect: "Les gardiens à proximité, et votre annonce prête à écrire" },
  { key: "sortir", art: ART.sortie, title: "Sortir et se retrouver", text: "Une rando, un repas, une partie de cartes", effect: "Des sorties selon vos goûts, à rejoindre ou à proposer" },
  { key: "service", art: () => ART.jardin, title: "Se rendre service", text: "Un potager, un trajet, des courses", effect: "Les coups de main demandés autour de vous" },
  { key: "aventure", art: () => ART.ensemble, title: "Vivre une aventure", text: "Un chantier à plusieurs, un refuge à aider", effect: "Les chantiers et les associations qui cherchent du monde" },
];
const FAMILY_ART: Record<TasteFamilyKey, () => string> = {
  nature: () => ART.marche, sport: () => "/saison/hiver-skis.webp", cuisine: () => ART.courses, jeux: () => ART.jeux, jardin: () => ART.jardin, culture: () => ART.fauteuil, animaux: () => ART.chat, souffler: () => ART.banc,
};
const TASTE_ART: Record<string, () => string> = { "Randonnée": () => ART.marche, "Balade tranquille": ART.balade, Cuisine: () => ART.courses, Jardinage: () => ART.jardin, Lecture: () => ART.fauteuil, "Jeux de société": () => ART.jeux, "Jeux de cartes": () => ART.jeux };
const artFor = (taste: string) => (TASTE_ART[taste] ?? ART.sortie)();

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dayFr = (iso: string) => calendarDate(iso).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const sitDates = (s: WelcomeSit) => rangeFr(s.startDate, s.endDate).replace(/^d/, "D") || "Dates à convenir";

const Parcours = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const raw = pathname.replace(/\/+$/, "").split("/").pop();
  const step: WelcomeStep = isWelcomeStep(raw) ? raw : "esprit";
  const next = params.get("next") ? safeNext(params.get("next")) : null;
  const direct = isExplicitNext(next);
  /** Venu de « Ce que vous nous avez dit » : une seule réponse à changer, puis retour. */
  const single = params.get("retour") === "1";

  const [s, setS] = useState<WelcomeState | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tried, setTried] = useState(false);
  const [family, setFamily] = useState<TasteFamilyKey | null>(null);
  const [detail, setDetail] = useState(0);
  const [sit, setSit] = useState<WelcomeSit | null>(null);
  const [offerReady, setOfferReady] = useState(false);
  const [sharing, setSharing] = useState<number | null>(null);

  const load = () => {
    if (!user) return;
    setLoadError(false);
    loadWelcome(user.id).then(setS).catch(() => setLoadError(true));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user?.id]);
  useEffect(() => { setFailed(false); setTried(false); setFamily(null); setDetail(0); }, [step]);
  useAccueilViewed(step, !!s);

  const details = useMemo(() => detailsFor(s?.interests ?? []), [s?.interests]);
  const outingTaste = useMemo(() => firstOutingTaste(s?.interests ?? []), [s?.interests]);
  const sunday = useMemo(() => nextOutingSunday(today()), []);

  // La proposition : une vraie garde ouverte et un vrai nombre, lus à l'arrivée sur l'écran.
  useEffect(() => {
    if (step !== "commencer" || !user || !s) return;
    let cancelled = false;
    setOfferReady(false);
    Promise.all([
      import("@/lib/arrivalFirstStep").then((m) => m.loadFirstStep(user.id)).then((d) => d.best ?? d.closest[0] ?? null).catch(() => null),
      outingTaste ? membersSharing(outingTaste).catch(() => null) : Promise.resolve(null),
    ]).then(([card, n]) => {
      if (cancelled) return;
      setSit(card ? { id: card.id, title: card.title ?? "", city: card.city, startDate: card.start_date, endDate: card.end_date } : null);
      setSharing(n);
      setOfferReady(true);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, user?.id, !!s, outingTaste]);

  if (!user) return null;
  if (loadError) return <AccueilShell step={step} title="Accueil"><LoadFailed what="votre accueil" onRetry={load} /></AccueilShell>;
  if (!s) return <main className="acc" aria-busy="true" />;

  const set = (patch: Partial<WelcomeState>) => setS((prev) => (prev ? { ...prev, ...patch } : prev));
  const go = (to: WelcomeStep) => navigate(stepPath(to, next));
  const forward = (from: WelcomeStep) => single ? navigate(ANSWERS_PATH) : go(stepAfter(from, details.length > 0));
  const prev = stepBefore(step, details.length > 0);
  const back = single ? () => navigate(ANSWERS_PATH) : direct ? null : prev ? () => go(prev) : null;
  /** Une écriture, puis la suite ; en échec, on reste et on le dit. */
  const run = async (write: () => Promise<Partial<WelcomeState> | void>, then: () => void, extra?: Record<string, unknown>) => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const patch = await write();
      if (patch) set(patch);
      trackAccueil("completed", step, extra);
      then();
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  const right = direct || single ? null : stepNumber(step);

  if (step === "esprit") return (
    <AccueilShell step={step} title="Bienvenue" centerFoot="side"
      foot={<MainButton busy={busy} onClick={() => run(async () => { if (s.seen) return undefined; await markWelcomeSeen(user.id); return { seen: true }; }, () => go("construit"))}>Ce qu'on construit</MainButton>}>
      <div className="acc-two" data-art="left">
        <div className="acc-side acc-scenes">
          <img src={ART.cles} alt="Aquarelle : deux personnes devant une porte, l'une tend des clés à l'autre, un chien assis entre elles" className="acc-art" />
          <img src={ART.jeux} alt="Aquarelle : deux personnes jouent aux cartes autour d'un café" className="acc-art" />
          <img src={ART.ensemble} alt="Aquarelle : trois personnes plantent un potager ensemble, un chien les regarde" className="acc-art" />
        </div>
        <div>
          <Founders />
          <h1 className="mt-4">La technologie, pour se rencontrer.</h1>
          <p className="acc-serif mt-4 text-[22px] font-medium leading-snug" style={{ color: "var(--acc-green)" }}>Confier ses clés, c'est ouvrir bien plus qu'une porte.</p>
          <div className="acc-scenes-tel" aria-hidden="true"><img src={ART.clesPetit} alt="" /><img src={ART.jeux} alt="" /><img src={ART.ensemble} alt="" /></div>
          <p className="mt-4">Une maison reste vivante, un chat garde ses habitudes, quelqu'un découvre une région.</p>
          <p className="mt-3">Et puis il y a tout le reste&nbsp;: une rando le dimanche, une partie de cartes, un potager à arroser, un chantier à plusieurs.</p>
          <p className="mt-3">On fait connaissance, on se rend service, on se revoit. De proche en proche, un réseau se tisse, avec des gens sur qui compter.</p>
          <p className="acc-rule mt-5 pt-4" style={{ color: "var(--acc-mut)" }}>37 maisons gardées en cinq ans, et Rio, un chien chez qui nous sommes retournés six fois. Guardiens est né de ces rencontres.</p>
          <p className="acc-serif mt-2 text-xl italic">Jérémie et Elisa</p>
        </div>
      </div>
      <SaveFailed show={failed} />
    </AccueilShell>
  );

  if (step === "construit") return (
    <AccueilShell step={step} title="Ce qu'on construit" onBack={back} centerFoot foot={<MainButton onClick={() => { trackAccueil("completed", step); go("tente"); }}>Allons-y</MainButton>}>
      <h1 className="lg:mt-2 lg:text-center">Un réseau où l'on se propose ce qui nous ressemble</h1>
      <ul className="mt-3 lg:mt-9 lg:grid lg:grid-cols-3 lg:gap-11">
        {BUILD.map((b) => (
          <li key={b.title} className="flex items-center gap-[18px] py-3 lg:block lg:text-center">
            <img src={b.art} alt="" aria-hidden="true" className="acc-art h-[104px] w-[108px] flex-none lg:h-[210px] lg:w-full" />
            <div><h2 className="acc-serif text-xl font-semibold leading-tight lg:mt-4 lg:text-[25px]">{b.title}</h2><p className="mt-1" style={{ color: "var(--acc-mut)" }}>{b.text}</p></div>
          </li>
        ))}
      </ul>
      <p className="acc-rule mt-3 pt-4 text-[17px] lg:mx-auto lg:mt-7 lg:max-w-[720px] lg:text-center">Voilà pourquoi nous allons vous poser quelques questions. Vos goûts apparaissent sur votre profil, et vous les changez quand vous voulez.</p>
    </AccueilShell>
  );

  if (step === "tente") return (
    <AccueilShell step={step} title="Ce qui vous tente" onBack={back} right={right} centerFoot
      foot={<MainButton busy={busy} onClick={() => run(async () => { const r = await saveWishes(user.id, s.role, s.wishes, s.answeredAt); void Promise.resolve(refreshProfile?.()).catch(() => {}); return { role: r.role, answeredAt: r.answered }; }, () => forward(step), { wishes: s.wishes })}>Continuer</MainButton>}>
      <h1 className="lg:text-center">Qu'est-ce qui vous tente&nbsp;?</h1>
      <p className="acc-lead mb-3 mt-2 lg:text-center">Votre accueil s'organise autour de vos choix, et ils se voient sur votre fiche.</p>
      <div role="group" aria-label="Ce qui vous tente" className="acc-wishes">
        {WISHES.map((w) => <WishRow key={w.key} art={w.art()} title={w.title} text={w.text} effect={w.effect} on={s.wishes.includes(w.key)}
          onToggle={() => set({ wishes: s.wishes.includes(w.key) ? s.wishes.filter((x) => x !== w.key) : [...s.wishes, w.key] })} />)}
      </div>
      <SaveFailed show={failed} />
    </AccueilShell>
  );

  if (step === "gouts") {
    const open = TASTE_FAMILIES.find((f) => f.key === family) ?? null;
    const toggle = (t: string) => set({ interests: toggleTaste(s.interests, t) });
    const save = () => run(async () => ({ answeredAt: await saveInterests(user.id, s.role, s.interests, s.answeredAt) }), () => forward(step), { count: s.interests.length });
    const groups = open?.groups.map((g) => (
      <div key={g.label}><h3 className="acc-sub">{g.label}</h3><div className="acc-chips">{g.tastes.map((t) => <Chip key={t} on={s.interests.includes(t)} onClick={() => toggle(t)}>{tasteLabel(t)}</Chip>)}</div></div>
    ));
    if (open) return (
      <AccueilShell step={`${step}-${open.key}`} title={open.label} onBack={() => setFamily(null)} right={right}
        foot={<><span className="acc-not-lg contents"><MainButton onClick={() => setFamily(null)}>Garder ces choix</MainButton></span><span className="hidden lg:contents"><MainButton busy={busy} onClick={save}>Continuer</MainButton></span></>}>
        <h1 className="acc-only-lg">Qu'est-ce que vous aimez&nbsp;?</h1>
        <p className="acc-lead acc-only-lg mt-1">Large ou précis, comme vous voulez.</p>
        <div className="lg:mt-5 lg:grid lg:grid-cols-[310px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Familles de goûts" className="acc-only-lg">
            {TASTE_FAMILIES.map((f) => (
              <button key={f.key} type="button" className="acc-chip !flex w-full !justify-start !text-left" aria-current={f.key === open.key ? "true" : undefined} aria-pressed={f.key === open.key} onClick={() => setFamily(f.key)}>
                <img src={FAMILY_ART[f.key]()} alt="" aria-hidden="true" className="acc-art h-11 w-12 flex-none" />{f.label}
              </button>
            ))}
          </nav>
          <section className="lg:border-l lg:border-[var(--acc-line)] lg:pl-12">
            <div className="flex items-center gap-4">
              <img src={FAMILY_ART[open.key]()} alt="" aria-hidden="true" className="acc-art h-[70px] w-[60px] flex-none lg:hidden" />
              <div><h1 className="!text-[26px] lg:hidden">{open.label}</h1><h2 className="acc-serif hidden text-[30px] font-semibold lg:block">{open.label}</h2><p className="acc-lead lg:hidden">Large ou précis, comme vous voulez.</p></div>
            </div>
            {groups}
          </section>
        </div>
        <SaveFailed show={failed} />
      </AccueilShell>
    );
    const elsewhere = s.interests.filter((t) => !TOP_TASTES.includes(t));
    return (
      <AccueilShell step={step} title="Ce que vous aimez" onBack={back} right={right} foot={<MainButton busy={busy} onClick={save}>Continuer</MainButton>}>
        <h1>Qu'est-ce que vous aimez&nbsp;?</h1>
        <p className="acc-lead mb-3 mt-1">Quelques-uns suffisent, vous affinerez plus tard.</p>
        <div role="group" aria-label="Vos goûts" className="acc-chips">{[...TOP_TASTES, ...elsewhere].map((t) => <Chip key={t} on={s.interests.includes(t)} onClick={() => toggle(t)}>{tasteLabel(t)}</Chip>)}</div>
        <h2 className="acc-sub">Ou plus précisément</h2>
        <div className="acc-families">
          {TASTE_FAMILIES.map((f) => { const n = familyCount(f, s.interests); return (
            <button key={f.key} type="button" className="acc-family" onClick={() => setFamily(f.key)} aria-label={`${f.label}${n ? `, ${n} choisi${n > 1 ? "s" : ""}` : ""}`}>
              <img src={FAMILY_ART[f.key]()} alt="" aria-hidden="true" /><span>{f.label}</span><i aria-hidden="true" data-count={n || undefined}>{n || "+"}</i>
            </button>); })}
        </div>
        <SaveFailed show={failed} />
      </AccueilShell>
    );
  }

  if (step === "moi") {
    const abroad = s.country !== "FR";
    const card = publicWishes({ wishes: s.wishes, travel_mode: s.travelMode, dream_place: s.dreamPlace });
    const nameOk = s.firstName.trim().length >= 2;
    const placeOk = !!s.city.trim() && isPostalCodeValidForCountry(s.postalCode, s.country);
    const save = () => {
      setTried(true);
      if (!nameOk || !placeOk) return;
      void run(async () => {
        const answeredAt = await saveWho(user.id, s.role, s, s.answeredAt);
        if (!s.seen) await markWelcomeSeen(user.id);
        await markArrivalOnboardingDone(user.id, "G1", s.role);
        void Promise.resolve(refreshProfile?.()).catch(() => {});
        return { answeredAt, seen: true };
      }, () => (direct && next ? navigate(next) : forward(step)));
    };
    return (
      <AccueilShell step={step} title="Et vous ?" onBack={back} right={right} foot={<MainButton busy={busy} onClick={save}>Continuer</MainButton>}>
        <div className="acc-two">
          <div>
            <h1>Et vous&nbsp;?</h1>
            <p className="acc-lead mt-2">Remplissez les mots en vert.</p>
            <div className="acc-sentence mt-2">
              <div>Je m'appelle <input type="text" className="acc-word" style={{ width: 170 }} value={s.firstName} placeholder="prénom" aria-label="Votre prénom" autoComplete="given-name" maxLength={40}
                data-missing={tried && !nameOk ? "true" : undefined} aria-invalid={(tried && !nameOk) || undefined} onChange={(e) => set({ firstName: e.target.value })} /></div>
              {abroad ? <>
                <div>Je vis à <input type="text" className="acc-word" style={{ width: 200 }} value={s.city} placeholder="votre ville" aria-label="Votre ville" maxLength={80} data-missing={tried && !s.city.trim() ? "true" : undefined} onChange={(e) => set({ city: e.target.value })} /></div>
                <div><input type="text" className="acc-word" style={{ width: 160 }} value={s.postalCode} placeholder="code postal" aria-label="Votre code postal" maxLength={12} data-missing={tried && !placeOk ? "true" : undefined} onChange={(e) => set({ postalCode: e.target.value })} />
                  {" "}<select className="acc-word acc-select" aria-label="Votre pays" value={s.country} onChange={(e) => set({ country: e.target.value })}>{COUNTRIES.filter((c) => c.code !== "FR").map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></div>
              </> : <div>Je vis à <CommuneField value={{ city: s.city, postalCode: s.postalCode }} missing={tried && !placeOk} onChange={(p) => set({ city: p.city, postalCode: p.postalCode })} /></div>}
              {!direct && <>
                <div>Je me déplace <select className="acc-word acc-select" aria-label="Votre moyen de transport" value={s.travelMode ?? ""} onChange={(e) => set({ travelMode: (e.target.value || null) as TravelMode | null })}>
                  <option value="">à préciser</option>{TRAVEL_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select></div>
                <div>Pour une sortie, j'irais <select className="acc-word acc-select" aria-label="La distance pour une sortie" value={s.outingKm ?? ""} onChange={(e) => set({ outingKm: Number(e.target.value) || null })}>
                  <option value="">à préciser</option>{OUTING_DISTANCES.map((d) => <option key={d} value={d}>jusqu'à {d} km</option>)}</select></div>
                <div>Je rêve d'aller <select className="acc-word acc-select" style={{ maxWidth: "100%", fieldSizing: "content" } as CSSProperties} aria-label="La région qui vous fait rêver" value={s.dreamPlace ?? ""} onChange={(e) => set({ dreamPlace: cleanDreamPlace(e.target.value) })}>
                  <option value="">à préciser</option>{DREAM_PLACES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</select></div>
              </>}
            </div>
            <button type="button" className="acc-link" onClick={() => set({ country: abroad ? "FR" : "BE", city: "", postalCode: "" })}>{abroad ? "Je vis en France" : "Je vis hors de France"}</button>
            {tried && (!nameOk || !placeOk) && <p role="alert" className="mt-1 text-destructive">{!nameOk && !placeOk ? "Il manque votre prénom et votre commune." : !nameOk ? "Il manque votre prénom." : "Choisissez votre commune dans la liste."}</p>}
            <p className="acc-rule mt-3 pt-4"><b className="font-semibold">Pourquoi&nbsp;?</b> <span style={{ color: "var(--acc-mut)" }}>Pour vous montrer ce qui se passe à votre portée. {direct ? "Votre prénom et votre commune se voient sur votre fiche." : "Tout cela se voit sur votre fiche, avec vos goûts et ce qui vous tente. La distance reste entre vous et nous."} Votre adresse exacte reste privée.</span></p>
            <SaveFailed show={failed} />
          </div>
          <aside className="acc-side" aria-hidden="true">
            <p className="acc-over mb-3">Votre profil s'écrit avec vous</p>
            <div className="acc-sheet">
              <div className="flex items-center gap-5">
                {s.avatarUrl ? <img src={avatarImageUrl(s.avatarUrl, 104)} alt="" className="acc-photo" /> : <span className="acc-photo">Photo</span>}
                <div><p className="acc-serif text-[32px] font-semibold leading-tight">{s.firstName.trim() || "Votre prénom"}</p><p style={{ color: "var(--acc-mut)" }}>{s.city || "Votre commune"}</p></div>
              </div>
              {s.interests.length > 0 && <><p className="acc-serif mb-3 mt-5 text-[23px] font-medium leading-snug">Ce que j'aime</p>
                <div className="acc-chips">{s.interests.slice(0, 6).map((t) => <span key={t} className="acc-chip" aria-pressed="true">{tasteLabel(t)}</span>)}</div></>}
              {card && <dl className="mt-5 text-[17px]">{[["Ce qui me tente", card.wishes.join(", ").toLowerCase()], ["Je me déplace", card.travel.toLowerCase()], ["Je rêve d'aller", s.dreamPlace ? DREAM_PLACES.find((d) => d.value === s.dreamPlace)!.label : ""]].filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="acc-rule py-2"><dt className="inline" style={{ color: "var(--acc-mut)" }}>{k} : </dt><dd className="inline font-medium">{v}</dd></div>))}</dl>}
            </div>
          </aside>
        </div>
      </AccueilShell>
    );
  }

  if (step === "affiner") {
    const d = details[Math.min(detail, details.length - 1)];
    if (!d) return <Redirect to={single ? ANSWERS_PATH : stepPath("commencer", next)} />;
    const following = details[detail + 1];
    const save = (then: () => void) => run(async () => ({ answeredAt: await saveAnswers(user.id, s.answeredAt, { tastes: s.tastes }) }), then, { taste: d.taste });
    return (
      <AccueilShell step={`${step}-${detail}`} title={d.taste} onBack={detail > 0 ? () => setDetail(detail - 1) : back} right={right}
        foot={<><MainButton busy={busy} onClick={() => save(() => (following ? setDetail(detail + 1) : forward("affiner")))}>{following ? `Suivant : ${TASTE_OUTINGS[following.taste]?.noun ?? following.taste.toLowerCase()}` : "Continuer"}</MainButton>
          <TextButton onClick={() => forward("affiner")}>Affiner plus tard</TextButton></>}>
        <div className="acc-two">
          <div>
            <div className="flex items-center gap-4"><h1 className="flex-1 !text-[28px] lg:!text-[40px]">{d.title}</h1><img src={artFor(d.taste)} alt="" aria-hidden="true" className="acc-art h-[104px] w-[84px] flex-none lg:hidden" /></div>
            <p className="mt-2" style={{ color: "var(--acc-mut)" }}>Ces précisions restent entre vous et nous.</p>
            {d.questions.map((q) => <ChipQuestion key={`${d.taste}-${q.key}`} id={`q-${detail}-${q.key}`} label={q.label} options={q.options} multiple={q.multiple} value={s.tastes[d.taste]?.[q.key] ?? []} onPick={(v) => set({ tastes: answerTaste(s.tastes, d, q, v) })} />)}
            <SaveFailed show={failed} />
          </div>
          <aside className="acc-side" aria-hidden="true">
            <p className="acc-over mb-3">Ce que nous vous proposerons</p>
            <div className="acc-sheet text-center"><img src={artFor(d.taste)} alt="" className="acc-art mx-auto h-[260px] w-full" /><p className="acc-serif mt-4 text-2xl font-medium leading-snug">{tasteSentence(d, s.tastes) || "Vos réponses s'écrivent ici."}</p></div>
          </aside>
        </div>
      </AccueilShell>
    );
  }

  if (step === "commencer") {
    if (!offerReady) return <AccueilShell step={step} title="Par quoi on commence ?" onBack={back}><h1 className="lg:text-center">Par quoi on commence, {s.firstName.trim()}&nbsp;?</h1><p role="status" className="acc-lead mt-6 lg:text-center">On regarde ce qui se passe autour de vous.</p></AccueilShell>;
    const offer = firstOffer({ wishes: s.wishes, taste: outingTaste, sit });
    const finish = (to: string, choice: string) => {
      trackAccueil("completed", step, { offer: offer.kind, choice });
      void saveAnswers(user.id, s.answeredAt, { finished_at: new Date().toISOString() }).catch(() => {});
      navigate(to);
    };
    const outing = outingTaste ? TASTE_OUTINGS[outingTaste] : null;
    const garde = sit ? `/arrivee/garde/${sit.id}` : "/annonces";
    const main = {
      garde: () => ({ art: ART.arrivee(), title: sit!.title || `Une maison à ${sit!.city}`, text: `${sit!.city}, ${sitDates(sit!).toLowerCase()}`, cta: "Voir cette garde", to: garde }),
      confier: () => ({ art: ART.clesPetit, title: "Votre maison, le temps d'une absence", text: "Avec ou sans dates, on prépare votre annonce ensemble.", cta: "Faire garder ma maison", to: "/arrivee/partir" }),
      sortie: () => ({ art: artFor(outingTaste!), title: `${outing!.title}, ${dayFr(sunday)}`, text: sharing ? `${sharing} membres aiment ${outing!.noun} à moins de 30 km de chez vous.` : "Le jour, l'heure et le mot d'invitation sont déjà proposés.", cta: outing!.cta, to: tasteOutingUrl(outingTaste!, sunday) }),
      service: () => ({ art: ART.jardin, title: "Un coup de main près de chez vous", text: "Un potager, un trajet, des courses : à donner ou à demander.", cta: "Voir les coups de main", to: "/petites-missions" }),
      aventure: () => ({ art: ART.ensemble, title: "Un chantier à plusieurs", text: "Des associations et des projets cherchent du monde.", cta: "Voir les projets", to: "/projets" }),
    }[offer.kind]();
    return (
      <AccueilShell step={step} title="Par quoi on commence ?" onBack={back}>
        <h1 className="text-center">Par quoi on commence, {s.firstName.trim()}&nbsp;?</h1>
        <div className="acc-two lg:mt-6">
          <section className="mt-2 text-center">
            <img src={main.art} alt="" aria-hidden="true" className="acc-art mx-auto h-[150px] w-full lg:h-[290px]" />
            <h2 className="acc-serif mt-2 text-[22px] font-semibold leading-tight lg:text-[28px]">{main.title}</h2>
            <p className="mb-4 mt-1" style={{ color: "var(--acc-mut)" }}>{main.text}</p>
            <div className="acc-foot !p-0" data-center="true"><MainButton onClick={() => finish(main.to, "main")}>{main.cta}</MainButton></div>
          </section>
          <section aria-label="Autres idées" className="mt-6 lg:mt-0">
            {offer.kind !== "sortie" && outing && <OfferRow art={artFor(outingTaste!)} title={outing.title} text={`${dayFr(sunday)}, à proposer`} onClick={() => finish(tasteOutingUrl(outingTaste!, sunday), "sortie")} />}
            {offer.kind !== "garde" && sit && <OfferRow art={ART.arrivee()} title={sit.title || `Une garde à ${sit.city}`} text={sitDates(sit)} onClick={() => finish(garde, "garde")} />}
            {offer.kind !== "confier" && <OfferRow art={ART.clesPetit} title="Faire garder ma maison" text="Avec ou sans dates" onClick={() => finish("/arrivee/partir", "confier")} />}
            <OfferRow art={ART.depart()} title="Regarder d'abord" text="Gardes, sorties, coups de main" onClick={() => finish(stepPath("suite", null), "regarder")} />
            <div className="acc-rule" />
          </section>
        </div>
      </AccueilShell>
    );
  }

  return (
    <AccueilShell step={step} title="La suite" centerFoot="side" foot={<MainButton onClick={() => { trackAccueil("completed", step); navigate("/dashboard"); }}>Entrer dans mon espace</MainButton>}>
      <div className="acc-two" data-art="left">
        <img src={ART.balade()} alt="" aria-hidden="true" className="acc-art mx-auto h-[210px] w-full lg:h-[460px]" />
        <div>
          <h1 className="mt-3">On reste à côté de vous</h1>
          <p className="acc-lead mt-2">Votre espace garde le fil : où vous en êtes, et ce qui vient ensuite.</p>
          <div className="acc-rule mt-5 space-y-3 pt-5 text-[17px]">
            <p><b className="font-semibold">Dès qu'il se passe quelque chose</b>, un message, une garde, une réponse, vous êtes prévenu.</p>
            <p><b className="font-semibold">Vos goûts et vos réponses</b> se changent quand vous voulez, depuis votre profil.</p>
            <p><b className="font-semibold">Un doute&nbsp;?</b> Alma répond, et nous lisons vos messages.</p>
          </div>
        </div>
      </div>
    </AccueilShell>
  );
};

function Redirect({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace: true }); }, [to, navigate]);
  return null;
}

export default Parcours;
