/**
 * Lot PUBL4 (31/12/2026) : la garde, un mot laissé sur la table. Écran de
 * présentation, comme AlmaPublish dont il reprend les propriétés : l'état,
 * l'enregistrement et la publication restent dans CreateSit.
 */
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import installe from "@/assets/aquarelles/final-arrivee-450.webp";
import bouquet from "@/assets/aquarelles/merci-bouquet-260.webp";
import { useHideBottomNav } from "@/components/layout/ChromeVisibility";
import PublishShell, { AlmaSays, PB_LINK, pbChip, PbField } from "@/components/publier/PublishShell";
import TableLetter, { type LetterTexts } from "@/components/publier/TableLetter";
import { Button } from "@/components/ui/button";
import { shortNoticeTip } from "@/lib/almaMoments";
import { missesDates, missesPhoto, parisToday, pickDay, returnChoices, returnDay, type AlmaReturnAbout } from "@/lib/almaPublish";
import { trackEvent } from "@/lib/analytics";
import { daysBetween } from "@/lib/calendarDate";
import { isCoverDrawing } from "@/lib/cover";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import {
  CARE_CHOICES, composeCharacter, FACON_REMARK, followFacts, GARDE_LABEL, gardePlan, gardeTexts, nightsRemark, OTHER_SPECIES, PET_TILES, petsPhrase, petsPlural,
  PLACE_LINES, PLACE_MAX, readCharacter, SHORT_STAY_NIGHTS, traitsFor, type GardeFacon, type GardePet, type GardeStep, type Portrait,
} from "@/lib/gardeStory";
import { localTodayIso } from "@/lib/localDate";
import { hasMedication } from "@/lib/medication";
import { HOLIDAY_LABEL, nextHolidays, schoolZone } from "@/lib/schoolHolidays";
import { useCloseOnBack } from "@/lib/sheetBackClose";
import { HOUSING_TYPE_CHOICES, isFirstNameUsable, type HousingTypeValue } from "@/lib/sitCreateEntry";
import type { AlmaPublishExtras } from "./AlmaPublish";
import type { CreateSitExpressProps } from "./CreateSitExpress";
import { datesValid } from "./ExpressDatesCard";
import MonthPicker from "./MonthPicker";

export interface NewPet { key: number; species: string; name: string }
export interface PetPortrait { id: string; character: string; medication?: string }
export interface GardePublishExtras {
  gardePets: GardePet[];
  firstName: string;
  country: string;
  hasProperty: boolean;
  /** Brouillon repris : seules les questions encore ouvertes sont posées. */
  resumed: boolean;
  photos: string[];
  onPickPhoto: (url: string) => void;
  place: string;
  onPlace: (v: string) => void;
  /** Champ commune, affiché quand le profil n'en a pas. */
  cityField: ReactNode;
  /** Prénom, logement et nouveaux animaux. Faux : rien n'avance, les réponses restent à l'écran. */
  onHome: (o: { housing: HousingTypeValue | null; firstName: string | null; pets: Array<Omit<NewPet, "key">> }) => Promise<boolean>;
  onPortraits: (list: PetPortrait[]) => Promise<boolean>;
  /** « Quelqu'un passe » ou « Quelqu'un l'accueille » : la même absence, rangée en coup de main. */
  onNeed: (facon: Exclude<GardeFacon, "garde">, from: GardeStep) => void;
}
export type GardePublishProps = Omit<CreateSitExpressProps, "alma"> & AlmaPublishExtras & GardePublishExtras;

const card = (n: string) => `/cles/cartes/${n}.webp`;
const FIELD = "w-full min-h-[52px] rounded-2xl border-[1.5px] border-field bg-card px-4 py-3 text-[17px] text-foreground placeholder:text-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const ROUND = "h-12 w-12 shrink-0 rounded-full border-[1.5px] border-input bg-card text-2xl leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);

export default function GardePublish(p: GardePublishProps) {
  useHideBottomNav(true);
  const today = localTodayIso();
  const pets = p.gardePets;
  const homeKnown = p.hasProperty && !!(p.city ?? "").trim() && isFirstNameUsable(p.firstName);
  // Le chemin se décide à l'ouverture : une réponse donnée ne le raccourcit pas sous les yeux du membre.
  const [plan] = useState(() => gardePlan({ resumed: p.resumed, blocking: p.blocking, homeKnown, pets }));
  const [step, setStep] = useState<GardeStep>(plan[0]);
  /** Un détour depuis la relecture y revient. */
  const [detour, setDetour] = useState(false);
  const [facon, setFacon] = useState<GardeFacon>("garde");
  const [about, setAbout] = useState<AlmaReturnAbout>("dates");
  const [days, setDays] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [noted, setNoted] = useState<{ day: string; emails: boolean } | null>(null);
  const [backs, setBacks] = useState(0);
  const [housing, setHousing] = useState<HousingTypeValue | null>(null);
  const [name, setName] = useState(p.firstName);
  const [nameAsked] = useState(() => !isFirstNameUsable(p.firstName));
  const [added, setAdded] = useState<NewPet[]>([]);
  const nextKey = useRef(1);
  const [portraits, setPortraits] = useState<Record<string, Portrait>>({});
  const [care, setCare] = useState<Record<string, string>>({});
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  useEffect(() => { void trackEvent("garde_step", { source: "/sits/create", metadata: { step } }); }, [step]);

  // Le portrait compte tant qu'on ne sait pas s'il y a un animal : le chemin peut raccourcir, jamais s'allonger.
  const petsUnknown = plan.includes("foyer") && plan.indexOf(step) < plan.indexOf("portrait");
  const shown = plan.filter((s) => s !== "portrait" || pets.length > 0 || added.length > 0 || petsUnknown);
  const at = shown.indexOf(step);
  const go = (s: GardeStep) => { setFailed(false); setStep(s); };
  const visit = (s: GardeStep) => { setDetour(true); go(s); };
  const next = (count = pets.length) => {
    if (detour || !plan.includes(step)) { setDetour(false); go("relire"); return; }
    let i = plan.indexOf(step) + 1;
    if (plan[i] === "portrait" && count === 0) i += 1;
    go(plan[i] ?? "relire");
  };
  const back = () => {
    if (noted || step === "solution") { p.onLeave(); return; }
    if (step === "plus_tard" || (detour && step !== "relire")) { setDetour(false); go("relire"); return; }
    if (at <= 0) { p.onBack(); return; }
    go(shown[at - 1]);
  };
  useCloseOnBack((at > 0 || detour || step === "plus_tard") && step !== "solution" && !noted, () => { back(); setBacks((n) => n + 1); }, backs);

  const valid = datesValid(p.startDate, p.endDate, today);
  const range = valid ? formatDateRangeFr(p.startDate, p.endDate) : null;
  const startShown = p.startDate && p.startDate < today ? "" : p.startDate;
  const endShown = startShown ? p.endDate : "";
  const nights = valid ? daysBetween(p.startDate, p.endDate) ?? 0 : 0;
  const zone = schoolZone(p.postalCode, p.country);
  const holidays = zone ? nextHolidays(zone, today) : [];
  const noDates = missesDates(p.blocking);
  const noPhoto = missesPhoto(p.blocking);
  /** Lot PHOTO11 : un dessin tient la place de la photo, l'annonce part quand même. */
  const drawn = isCoverDrawing(p.photoUrl);
  const ownPhoto = !!p.photoUrl && !drawn;

  /* Le portrait en cours de saisie se lit déjà dans le mot. */
  const portraitOf = (x: GardePet): Portrait => portraits[x.id ?? ""] ?? readCharacter(x.character, x);
  const setPortrait = (x: GardePet, v: Portrait) => setPortraits((m) => ({ ...m, [x.id ?? ""]: v }));
  const everyone: GardePet[] = [
    ...pets.map((x) => ({ ...x, character: x.id && portraits[x.id] ? composeCharacter(portraits[x.id]) : x.character })),
    ...added.filter((a) => a.name.trim()).map((a) => ({ name: cap(a.name.trim()), species: a.species })),
  ];
  const many = petsPlural(everyone);
  const who = petsPhrase(everyone, true);

  // Les réponses en cours de saisie se lisent déjà dans le mot ; une phrase du membre ne bouge pas.
  const known = { housing: p.propertyType ?? null, city: p.city ?? null, pets };
  const texts = followFacts(p, gardeTexts(known), gardeTexts({ ...known, housing: known.housing ?? housing, pets: everyone }));
  const letter = (edit: boolean) => (
    <TableLetter
      {...(edit ? { title: p.title, absenceReason: p.absenceReason, sitterExpectations: p.sitterExpectations } : texts)} place={p.place}
      dates={range ? cap(range) : null} flexible={p.flexibleDates} pets={everyone} photoUrl={p.photoUrl} firstName={name}
      onEdit={edit ? (k: keyof LetterTexts, v: string) => ({ title: p.onTitle, absenceReason: p.onAbsenceReason, sitterExpectations: p.onSitterExpectations, place: p.onPlace })[k](v) : undefined}
    />
  );

  const saveHome = async () => {
    setBusy(true); setFailed(false);
    const list = added.map(({ species, name: n }) => ({ species, name: cap(n.trim()) }));
    const ok = await p.onHome({ housing: p.hasProperty ? null : housing, firstName: nameAsked && name.trim() !== p.firstName.trim() ? name.trim() : null, pets: list });
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    setAdded([]);
    next(pets.length + list.length);
  };
  const savePortraits = async () => {
    const list = pets.flatMap((x): PetPortrait[] => {
      if (!x.id) return [];
      const character = portraits[x.id] ? composeCharacter(portraits[x.id]) : (x.character ?? "");
      const given = care[x.id];
      if (character === (x.character ?? "") && !given) return [];
      return [{ id: x.id, character, ...(given ? { medication: given } : {}) }];
    });
    if (list.length > 0) {
      setBusy(true); setFailed(false);
      const ok = await p.onPortraits(list);
      setBusy(false);
      if (!ok) { setFailed(true); return; }
    }
    next();
  };

  const paris = parisToday();
  const choices = returnChoices(about, p.startDate, paris);
  const chosen = choices.find((c) => c.days === days) ?? choices[Math.min(1, choices.length - 1)];
  const later = () => { setAbout(noDates ? "dates" : "photo"); setDays(null); go("plus_tard"); };
  const confirmLater = async () => {
    setBusy(true); setFailed(false);
    const r = await p.onReturn(about, chosen.days);
    setBusy(false);
    if (!r.ok) { setFailed(true); return; }
    void trackEvent("alma_publish_later", { source: "/sits/create", metadata: { about, days: chosen.days } });
    setNoted({ day: returnDay(chosen.days, paris), emails: r.emails });
  };
  const solved = async () => {
    setBusy(true); setFailed(false);
    const ok = await p.onSolution();
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    void trackEvent("alma_publish_solution", { source: "/sits/create" });
    go("solution");
  };
  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) p.onPhotoFile(f);
    e.target.value = "";
  };

  const failure = failed && <p role="alert" className="m-0 text-[17px] font-medium text-destructive">L'enregistrement n'est pas passé. Vos réponses sont toujours là, réessayez dans un instant.</p>;
  const missing = (l: Array<string | false>) => {
    const m = l.filter((x): x is string => !!x);
    return m.length > 0 ? <p className="m-0 text-[16px] text-foreground/75" data-testid="garde-missing">Il manque : {m.join(", ")}</p> : null;
  };
  const detail = (
    <a href={p.stepsHref} onClick={(e) => { e.preventDefault(); p.onSwitchToSteps(); }} data-testid="alma-switch-to-steps"
      className="inline-flex min-h-11 items-center self-start text-[16px] text-foreground/75 underline underline-offset-4">Je préfère remplir mon annonce en détail</a>
  );
  const main = (label: string, onClick: () => void, disabled = false) => (
    <Button type="button" size="lg" disabled={disabled || busy} onClick={onClick}>{busy ? "Un instant…" : label}</Button>
  );

  let title = "", lead: ReactNode = null, body: ReactNode = null, actions: ReactNode = null;

  if (step === "facon") {
    title = who ? `Vous partez. Et ${petsPhrase(everyone)}\u00a0?` : "Vous partez. Et la maison\u00a0?";
    const row = (v: GardeFacon, art: string, t: string, s: string) => (
      <button key={v} type="button" aria-pressed={facon === v} onClick={() => setFacon(v)} className={facon === v ? "rounded-2xl bg-pastel-sage ring-2 ring-inset ring-primary" : ""}>
        <img src={art} alt="" className="h-[84px] w-full object-contain" />
        <span><b className="block font-heading text-[21px] font-semibold">{t}</b><span className="text-[17px] text-foreground/75">{s}</span></span>
      </button>
    );
    body = <>
      {p.publishedSitId && <p className="m-0 text-[16px]">Votre annonce est déjà en ligne. <a href={`/sits/${p.publishedSitId}`} className="font-semibold underline underline-offset-4">Voir mon annonce</a></p>}
      <div className="pb-row">
        {row("garde", installe, who ? (many ? "Ils gardent leur fauteuil" : "Garde son fauteuil") : "Quelqu'un y habite", "Un gardien habite chez vous, jour et nuit.")}
        {row("visites", card("cle_confiee"), who ? (many ? "Reçoivent de la visite" : "Reçoit de la visite") : "Quelqu'un passe", "On passe chaque jour nourrir, sortir, arroser.")}
        {row("accueil", card("chien_garde"), who ? (many ? "Partent en vacances aussi" : "Part en vacances aussi") : "Votre animal part en vacances aussi", "Quelqu'un l'accueille chez soi, avec le panier et les habitudes.")}
      </div>
      <AlmaSays>{FACON_REMARK[facon]}</AlmaSays>
      {detail}
    </>;
    actions = main("Continuer", () => { if (facon === "garde") next(); else p.onNeed(facon, detour ? "relire" : "facon"); });
  }

  if (step === "dates") {
    title = p.pastDates && noDates ? "Partez-vous une autre fois\u00a0?" : "Vous partez quand\u00a0?";
    lead = p.pastDates && noDates ? `Vos dates étaient ${formatDateRangeFr(p.pastDates.start, p.pastDates.end)}. Votre mot est toujours prêt : choisissez les nouvelles.` : null;
    const notice = valid ? shortNoticeTip(p.startDate, today) : null;
    const chips = holidays.filter((x) => x.end);
    body = <>
      {p.publishedSitId && <p className="m-0 text-[16px]">Votre annonce est déjà en ligne. <a href={`/sits/${p.publishedSitId}`} className="font-semibold underline underline-offset-4">Voir mon annonce</a></p>}
      {chips.length > 0 && <div className="flex flex-wrap gap-2">{chips.map((x) => (
        <button key={x.start} type="button" className={pbChip(p.startDate === x.start && p.endDate === x.end)} aria-pressed={p.startDate === x.start && p.endDate === x.end} onClick={() => p.onDates(x.start, x.end!, "preset")}>{HOLIDAY_LABEL[x.key]}</button>
      ))}</div>}
      <div className="max-w-[520px]">
        <MonthPicker key={chips.some((x) => x.start === startShown && x.end === endShown) ? startShown : "libre"} start={startShown} end={endShown} today={today} period={p.period}
          isMarked={(d) => holidays.some((x) => x.end && d >= x.start && d <= x.end)} onPick={(d) => { const n = pickDay(d, startShown, endShown); p.onDates(n.start, n.end, "autres"); }} />
        {zone && <p className="m-0 mt-2 text-[15px] text-foreground/70">Souligné : vacances scolaires{zone === "Corse" ? " de Corse" : ` de la zone ${zone}`}</p>}
      </div>
      <p aria-live="polite" className="m-0 text-[19px] font-semibold" data-testid="alma-range">{range ? cap(range) : startShown ? "Et le jour du retour\u00a0?" : "Touchez le jour du départ"}</p>
      {valid && (nights < SHORT_STAY_NIGHTS
        ? <div className="border-l-4 border-primary pl-4 text-[17px]" data-testid="garde-short-stay"><p className="m-0"><b className="font-semibold">Un court séjour.</b> Les gardiens se déplacent plus volontiers pour une semaine. Près de chez vous, quelqu'un peut aussi passer chaque jour.</p><button type="button" className={PB_LINK} onClick={() => p.onNeed("visites", "dates")}>Demander plutôt des passages</button></div>
        : notice ? <p className="m-0 border-l-4 border-primary pl-4 text-[17px]" data-testid="alma-short-notice">{notice}</p>
          : <AlmaSays>{nightsRemark(nights)}</AlmaSays>)}
      <button type="button" className={`${pbChip(p.flexibleDates)} self-start text-left`} aria-pressed={p.flexibleDates} onClick={() => p.onFlexibleDates(!p.flexibleDates)}>Un jour de plus ou de moins me convient</button>
      {failure}
      {p.pastDates && noDates && <button type="button" className={`${PB_LINK} self-start`} disabled={busy} onClick={() => void solved()}>J'ai trouvé une solution</button>}
      {detail}
    </>;
    actions = <>
      {main("Continuer", () => next(), noDates)}
      {noDates && <button type="button" className={PB_LINK} onClick={() => { p.onDates("", "", "autres"); next(); }}>Je ne sais pas encore</button>}
    </>;
  }

  if (step === "foyer") {
    title = "Qui reste à la maison\u00a0?";
    const count = (s: string) => added.filter((a) => (s === "nac" ? !["cat", "dog", "farm_animal"].includes(a.species) : a.species === s)).length;
    const change = (key: number, v: Partial<NewPet>) => setAdded((l) => l.map((a) => (a.key === key ? { ...a, ...v } : a)));
    const unnamed = added.some((a) => !a.name.trim());
    const noCity = !(p.city ?? "").trim();
    const noName = nameAsked && !isFirstNameUsable(name);
    const noHousing = !p.hasProperty && !housing;
    body = <>
      {pets.length > 0 && <p className="m-0 flex flex-wrap items-baseline gap-x-4 text-[17px]">{petsPhrase(pets, true)} {petsPlural(pets) ? "sont déjà là" : "est déjà là"}. <button type="button" className={PB_LINK} onClick={p.onAddPets}>Modifier</button></p>}
      <div>{PET_TILES.map((t) => {
        const n = count(t.species);
        const mine = added.filter((a) => (t.species === "nac" ? !["cat", "dog", "farm_animal"].includes(a.species) : a.species === t.species));
        return (
          <div key={t.species}>
            <div className="pb-count" role="group" aria-label={t.label}>
              <img src={card(t.art)} alt="" /><span className="flex-1 text-[17px] font-medium">{t.label}</span>
              <button type="button" className={ROUND} aria-label={`Retirer : ${t.label}`} disabled={n === 0} onClick={() => setAdded((l) => l.filter((a) => a.key !== mine[mine.length - 1]?.key))}>−</button>
              <output className="w-7 text-center text-[19px] font-semibold" aria-live="polite">{n}</output>
              <button type="button" className={ROUND} aria-label={`Ajouter : ${t.label}`} disabled={added.length >= 8} onClick={() => setAdded((l) => [...l, { key: nextKey.current++, species: t.species, name: t.species === "farm_animal" && n === 0 ? "Les poules" : "" }])}>+</button>
            </div>
            {mine.map((a) => (
              <div key={a.key} className="flex flex-col gap-3 py-3">
                <label className="block text-[17px] font-semibold">{t.ask}<input className={`${FIELD} mt-2 font-normal`} value={a.name} maxLength={40} onChange={(e) => change(a.key, { name: e.target.value })} /></label>
                {t.species === "nac" && <div className="flex flex-wrap gap-2" role="group" aria-label="Quel animal">{OTHER_SPECIES.map((o) => <button key={o.value} type="button" aria-pressed={a.species === o.value} className={pbChip(a.species === o.value)} onClick={() => change(a.key, { species: o.value })}>{o.label}</button>)}</div>}
              </div>
            ))}
          </div>
        );
      })}</div>
      <AlmaSays>{everyone.length >= 4 ? "Belle équipe. Personne ne va s'ennuyer." : pets.length + added.length === 0 ? "Personne ? Une maison aussi aime qu'on ouvre ses volets." : null}</AlmaSays>
      {!p.hasProperty && <PbField label="Votre logement"><div className="flex flex-wrap gap-2">{HOUSING_TYPE_CHOICES.map((c) => <button key={c.value} type="button" aria-pressed={housing === c.value} className={pbChip(housing === c.value)} onClick={() => setHousing(c.value)}>{c.label}</button>)}</div></PbField>}
      {p.cityField}
      {nameAsked && <label className="block text-[18px] font-semibold">Votre prénom<input className={`${FIELD} mt-2 font-normal`} value={name} autoComplete="given-name" maxLength={40} onChange={(e) => setName(e.target.value)} /></label>}
      {failure}
    </>;
    actions = <>{missing([unnamed && "un prénom", noHousing && "votre logement", noCity && "votre commune", noName && "votre prénom"])}{main("Continuer", () => void saveHome(), unnamed || noHousing || noCity || noName)}</>;
  }

  if (step === "portrait") {
    title = pets.length === 1 ? `${petsPhrase(pets, true)}, en vrai` : "Votre petit monde, en vrai";
    lead = many ? "Touchez ce qui leur ressemble." : "Touchez ce qui lui ressemble.";
    body = <>
      {pets.filter((x) => x.id).map((x) => {
        const v = portraitOf(x);
        return (
          <section key={x.id} aria-label={x.name} className="flex flex-col gap-4">
            {pets.length > 1 && <h2 className="m-0 text-[19px] font-semibold">{x.name}</h2>}
            <div className="pb-traits">{traitsFor(x).map((t) => {
              const on = v.picked.includes(t);
              return <button key={t} type="button" aria-pressed={on} onClick={() => setPortrait(x, { ...v, picked: on ? v.picked.filter((y) => y !== t) : [...v.picked, t] })}>{t}</button>;
            })}</div>
            <label className="block text-[18px] font-semibold">Avec vos mots
              <textarea className={`${FIELD} mt-2 font-normal`} rows={2} maxLength={180} value={v.own} placeholder="Boit au robinet, et seulement au robinet" onChange={(e) => setPortrait(x, { ...v, own: e.target.value })} /></label>
            {/* Un soin déjà décrit sur la fiche de l'animal reste tel quel. */}
            {!hasMedication(x.medication) && <PbField label="Des soins à donner"><div className="flex flex-wrap gap-2">{CARE_CHOICES.map((c) => { const on = care[x.id!] === c; return <button key={c} type="button" aria-pressed={on} className={pbChip(on)} onClick={() => setCare((m) => ({ ...m, [x.id!]: on ? "" : c }))}>{c}</button>; })}</div></PbField>}
          </section>
        );
      })}
      {failure}
    </>;
    actions = <>{main("Continuer", () => void savePortraits())}{!detour && <button type="button" className={PB_LINK} onClick={() => next()}>Je le dirai plus tard</button>}</>;
  }

  if (step === "photo") {
    title = "Votre endroit préféré";
    lead = "Celui qui vous manquera un peu. Une photo prise maintenant au téléphone convient très bien.";
    body = <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={pickFile} aria-label="Prendre une photo" />
      <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pickFile} aria-label="Choisir une photo" />
      {p.photos.length > 0 && <div className="pb-shots" role="group" aria-label="Vos photos">{p.photos.slice(0, 6).map((u, i) => (
        <button key={u} type="button" aria-pressed={p.photoUrl === u} aria-label={`Photo ${i + 1}`} onClick={() => p.onPickPhoto(u)}><img src={u} alt="" className="h-full w-full object-cover" /></button>
      ))}</div>}
      <div className="flex flex-col gap-2 sm:flex-row lg:hidden">
        <Button type="button" variant={ownPhoto ? "outline" : "default"} className="h-[54px] rounded-full px-6 text-[17px]" disabled={p.uploading} onClick={() => cameraRef.current?.click()}>{p.uploading ? "Envoi en cours…" : "Prendre une photo"}</Button>
        <Button type="button" variant="outline" className="h-[54px] rounded-full px-6 text-[17px]" disabled={p.uploading} onClick={() => galleryRef.current?.click()}>Choisir dans ma galerie</Button>
      </div>
      <div className="hidden lg:block">
        <Button type="button" variant={ownPhoto ? "outline" : "default"} className="h-[54px] rounded-full px-6 text-[17px]" disabled={p.uploading} onClick={() => galleryRef.current?.click()}>{p.uploading ? "Envoi en cours…" : ownPhoto ? "Ajouter une photo" : "Choisir une photo"}</Button>
        {!p.photoUrl && <p className="m-0 mt-3 text-[16px] text-foreground/75">Vos photos sont dans votre téléphone ? Gardez votre brouillon : il vous y attend, dans vos annonces.</p>}
      </div>
      {drawn && <p role="status" className="m-0 text-[17px]" data-testid="garde-drawing">Un dessin tient la place de votre photo. La vôtre le remplacera dès que vous l'ajoutez.</p>}
      {p.photoTip && <p role="status" className="m-0 text-[16px] text-foreground/75">{p.photoTip}</p>}
      {ownPhoto && <PbField label="Ce qu'on y fait" hint="Une phrase suffit">
        {!p.place.trim() && <div className="mb-3 flex flex-wrap gap-2">{PLACE_LINES.map((l) => <button key={l.label} type="button" className={pbChip(false)} onClick={() => p.onPlace(l.line)}>{l.label}</button>)}</div>}
        <textarea className={FIELD} rows={2} maxLength={PLACE_MAX} aria-label="Ce qu'on y fait" value={p.place} placeholder="Touchez un endroit pour commencer, ou écrivez" onChange={(e) => p.onPlace(e.target.value)} />
      </PbField>}
    </>;
    actions = <>{main("Continuer", () => next(), !p.photoUrl || p.uploading)}{!p.photoUrl && <button type="button" className={PB_LINK} disabled={p.uploading} onClick={() => { p.onDrawing(); next(); }}>Continuer avec un dessin en attendant</button>}{!p.photoUrl && !detour && <button type="button" className={PB_LINK} onClick={() => next()}>Je l'ajoute plus tard</button>}</>;
  }

  if (step === "relire") {
    const homeMissing = p.blocking.some((b) => b.id === "city" || b.id === "property");
    const text = p.blocking.filter((b) => /^(title|desc-)/.test(b.id));
    const others = p.blocking.some((b) => !/^(date|photo$|title|desc-|city$|property$)/.test(b.id));
    title = noDates ? "Tout est prêt, il manque vos dates" : noPhoto ? "Tout est prêt, il manque une photo" : "Le mot que vous laissez sur la table";
    body = <>
      <p className="m-0 text-[17px]">Touchez une phrase pour la changer.</p>
      <div className="pb-inline lg:hidden">{letter(true)}</div>
      <div className="empty:hidden">{p.moderationNotice?.("title")}{p.moderationNotice?.("absenceReason")}{p.moderationNotice?.("ownerMessage")}{p.moderationNotice?.("sitterExpectations")}</div>
      {p.overlapSitId && <p role="status" className="m-0 text-[17px]" data-testid="alma-overlap">Vous avez déjà une annonce à ces dates. <a href={`/sits/${p.overlapSitId}`} className="font-semibold underline underline-offset-4">La voir</a></p>}
      {!noDates && !noPhoto && who && <AlmaSays>{`${who} ${many ? "ont relu" : "a relu"}. Rien à redire, à part les croquettes.`}</AlmaSays>}
      <div className="flex flex-wrap gap-x-6">
        <button type="button" className={PB_LINK} onClick={() => visit("dates")}>Mes dates</button>
        {pets.length > 0
          ? <><button type="button" className={PB_LINK} onClick={() => visit("portrait")}>Le portrait</button><button type="button" className={PB_LINK} onClick={p.onAddPets}>Mes animaux</button></>
          : <button type="button" className={PB_LINK} onClick={() => visit("foyer")}>Ajouter un animal</button>}
        <button type="button" className={PB_LINK} onClick={() => visit("photo")}>La photo</button>
        <button type="button" className={PB_LINK} onClick={() => visit("facon")}>Changer de solution</button>
      </div>
      {p.refusedElsewhere && <p role="alert" className="m-0 text-[17px] text-destructive">À revoir dans le formulaire détaillé : {p.refusedElsewhere}.</p>}
      {detail}
    </>;
    actions = noDates || noPhoto
      ? <>{main(noDates ? "Ajouter mes dates" : "Ajouter une photo", () => visit(noDates ? "dates" : "photo"))}<button type="button" className={PB_LINK} onClick={later}>Garder mon brouillon</button></>
      : homeMissing ? main("Compléter mon annonce", () => visit("foyer"))
        : others || p.refusedElsewhere ? main("Compléter mon annonce", p.onComplete)
          : <>{missing(text.map((b) => low(b.label)))}{main(p.publishing ? "Publication en cours…" : "Publier", p.onPublish, p.publishing || text.length > 0)}<p className="m-0 text-[16px] text-foreground/75">C'est gratuit. Vous choisissez qui vient.</p></>;
  }

  if (step === "plus_tard" && !noted) {
    title = about === "photo" ? "Quand aurez-vous une photo\u00a0?" : "Quand pensez-vous connaître vos dates\u00a0?";
    lead = "Votre annonce est gardée dans vos brouillons.";
    body = <>
      <div role="radiogroup" aria-label="Quand revenir vers vous" className="flex flex-wrap gap-2">{choices.map((c) => <button key={c.days} type="button" role="radio" aria-checked={c.days === chosen.days} className={pbChip(c.days === chosen.days)} onClick={() => setDays(c.days)}>{c.label}</button>)}</div>
      <p aria-live="polite" className="m-0 text-[17px]" data-testid="alma-promise"><b className="block font-heading text-[21px] font-semibold">Je vous écris {returnDay(chosen.days, paris)}</b>Un seul email. Le lien ouvre directement cette question.</p>
      {failure}
    </>;
    actions = main("C'est entendu", () => void confirmLater());
  }
  if (step === "solution" || (step === "plus_tard" && noted)) {
    title = step === "solution" ? "Tant mieux, bon voyage" : noted?.emails ? `C'est noté, à ${noted.day}` : "Votre annonce vous attend";
    lead = step === "solution" ? "Les rappels s'arrêtent. Votre annonce reste dans vos brouillons pour la prochaine fois."
      : noted?.emails ? "Je vous écris ce jour-là. Vous pouvez reprendre votre annonce avant, dans vos brouillons." : "Vous avez coupé ces emails dans vos réglages : retrouvez-la dans vos brouillons quand vous voulez.";
    body = <img src={bouquet} alt="" width={200} height={200} className="h-[200px] w-[200px] object-contain" />;
    actions = main("Aller à mon accueil", p.onLeave);
  }

  return (
    <PublishShell
      mood="garde" name="Votre garde" stepKey={noted ? "note" : step} title={title} lead={lead}
      step={at >= 0 && !detour ? { at: at + 1, of: shown.length, label: GARDE_LABEL[step as keyof typeof GARDE_LABEL] } : undefined}
      back={{ label: "Retour", onClick: back }}
      paper={letter(step === "relire")}
      peek={step === "relire" || step === "plus_tard" || step === "solution" ? undefined : { open: "Voir mon annonce", close: "Fermer l'aperçu" }}
      actions={actions}
    >{body}</PublishShell>
  );
}
