/** Lot PRF5 : les animaux du foyer. Un tirage par animal, puis ce qu'il faut savoir de lui, en phrases à toucher. */
import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import BreedAutocompleteInput from "@/components/breeds/BreedAutocompleteInput";
import BreedEditorialLink from "@/components/breeds/BreedEditorialLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAlmaPetSuggestion } from "@/hooks/useAlmaPetSuggestion";
import type { useMaPage } from "@/hooks/useMaPage";
import type { Pet } from "@/hooks/useOwnerProfile";
import { SPECIES, petDays, petSaid, petWho, petWordPatch, petWordView, type PetWord } from "@/lib/animauxEnPhrases";
import { helpsInPhrase } from "@/lib/maPage";
import { petAgeLabel, petSpeciesLabel } from "@/lib/petLabels";
import { trackProfileSaved } from "@/lib/profileSaved";
import nourrir from "@/assets/accueil/f-nourrir.webp";
import Phrase, { LINK, Pick, Word, type PhraseControl } from "./Phrase";
import FreeText, { Part } from "./TexteLibre";
import Tirage, { Strip } from "./Tirage";
import { usePetPhoto } from "./usePetPhoto";

type Page = ReturnType<typeof useMaPage>;
const FIELD = "h-12 max-w-[420px] rounded-md bg-card text-[18px] md:text-[18px]";
const NEW = "nouveau";

export default function Animaux({ p }: { p: Page }) {
  const [params] = useSearchParams();
  const [shown, setShown] = useState<string | null>(() => params.get("animal"));
  const [said, setSaid] = useState<string | null>(null);
  const pet = shown === NEW ? null : p.pets.find((a) => a.id === shown) ?? p.pets[0] ?? null;
  const show = (id: string) => { setShown(id); setSaid(null); };
  return (
    <>
      {p.pets.length > 0 && (
        <Strip label="Vos animaux">
          {p.pets.map((a, i) => <Tirage key={a.id} index={i} title={petSaid(a)} line={[petSpeciesLabel(a.species), petAgeLabel(a.age)].filter(Boolean).join(", ")} photo={a.photo_url} art={nourrir} open={pet?.id === a.id} onClick={() => show(a.id!)} />)}
          <Tirage index={p.pets.length} title="Un autre animal" action="Le présenter" open={!pet} onClick={() => show(NEW)} />
        </Strip>
      )}
      {said && <p role="status" className="mt-2">{said}</p>}
      <div className="mt-4">
        {pet
          ? <Animal key={pet.id} pet={pet} p={p} onGone={(name) => { setShown(null); setSaid(`${name} n'est plus sur votre page.`); }} />
          : <Nouveau p={p} onAdded={(id, name) => { setShown(id); setSaid(`${name} est sur votre page. Le reste se complète quand vous voulez.`); }} onClose={p.pets.length > 0 ? () => show(p.pets[0].id!) : undefined} />}
      </div>
    </>
  );
}

function Animal({ pet, p, onGone }: { pet: Pet; p: Page; onGone: (name: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<PetWord | null>(null);
  const [done, setDone] = useState<{ word: PetWord; back: Partial<Pet> } | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const name = petSaid(pet);
  const save = async (patch: Partial<Pet>): Promise<boolean> => {
    setBusy(true);
    try {
      const ok = await p.updatePet({ ...pet, ...patch });
      if (ok) trackProfileSaved("owner", "page:animal", patch);
      return ok;
    } finally { setBusy(false); }
  };
  const photo = usePetPhoto(p.user!.id!, (photo_url) => save({ photo_url }));
  const keep = async (word: PetWord, patch: Partial<Pet>) => {
    const back = Object.fromEntries(Object.keys(patch).map((k) => [k, pet[k as keyof Pet]])) as Partial<Pet>;
    if (!(await save(patch))) return;
    setOpen(null);
    setDone({ word, back });
    document.getElementById(`mot-${word}`)?.focus({ preventScroll: true });
  };
  const c: PhraseControl<PetWord> = {
    view: (k) => petWordView(k, pet), open, done: done?.word ?? null, saving: busy,
    setOpen: (k) => { setOpen(k); setDone(null); },
    onPick: (k, ids) => { if (k !== "race" && k !== "age") void keep(k, petWordPatch(k, ids)); },
    onUndo: async () => { if (done && await save(done.back)) setDone(null); },
    field: (k) => k === "race"
      ? <Field key="race" label={petWordView("race", pet).intro} value={pet.breed} species={pet.species} saving={busy} onSave={(v) => void keep("race", { breed: v })} onClose={() => setOpen(null)} />
      : k === "age"
        ? <Field key="age" label="Son âge, en années" help="Moins d'un an : écrivez 0." number value={pet.age === null ? "" : String(pet.age)} saving={busy} onSave={(v) => void keep("age", { age: v === "" ? null : Number(v) })} onClose={() => setOpen(null)} />
        : null,
  };
  const text = (field: "character" | "food" | "medication" | "special_needs" | "owner_breed_note") => ({ value: pet[field], saving: busy, onSave: (v: string) => save({ [field]: v }) });
  return (
    <div data-animal={pet.id}>
      <Phrase c={c} parts={petWho(pet)} />
      <FreeText label="Son caractère" lead="Son caractère : " max={300} rows={3} placeholder="Câlin le matin, joueur le soir." {...text("character")} />
      <input {...photo.field} aria-label={`Photo de ${name}`} />
      <div className="mt-1 flex flex-wrap items-center gap-x-6">
        <button type="button" className={LINK} disabled={photo.sending || busy} onClick={photo.choose}>{photo.sending ? "La photo arrive" : pet.photo_url ? "Changer sa photo" : "Ajouter sa photo"}</button>
        {!renaming && <button type="button" className={LINK} onClick={() => setRenaming(true)}>Changer son nom</button>}
      </div>
      {renaming && <Field label="Son nom" value={pet.name} required saving={busy} onSave={async (v) => { if (await save({ name: v })) setRenaming(false); }} onClose={() => setRenaming(false)} />}
      <Part title="Ses journées"><Phrase c={c} parts={petDays(pet)} /></Part>
      <Part title="Ses repas et ses soins">
        <FreeText bare label="Ses repas" max={1000} empty="Dire ce qu'on lui donne, et quand" placeholder="Deux bols de croquettes, à 8 h et à 19 h." {...text("food")} />
        <FreeText label="Ses médicaments" lead="Côté médicaments : " max={500} rows={3} quick="Aucun" placeholder="Un comprimé le matin, avec sa pâtée." {...text("medication")} />
      </Part>
      <Part title="Bon à savoir">
        <FreeText bare label="Bon à savoir" max={1000} empty="Une habitude, une peur, un petit secret" placeholder="Peur de l'orage. Une radio allumée suffit." {...text("special_needs")} />
        {pet.owner_breed_note.trim() && <FreeText label="Votre mot sur sa race" max={1000} placeholder="" {...text("owner_breed_note")} />}
      </Part>
      <div className="mt-6 flex flex-col items-start">
        {pet.breed.trim() && <BreedEditorialLink species={pet.species} breed={pet.breed} label={`Lire la fiche ${helpsInPhrase(pet.breed)}`} className={`${LINK} text-[17px]`} />}
        {leaving
          ? <div role="group" aria-label={`Retirer ${name}`}>
            <p>Ses réponses et sa photo seront effacées, sans retour possible.</p>
            <div className="flex flex-wrap items-center gap-x-6">
              <button type="button" className={LINK} disabled={busy} onClick={async () => { setBusy(true); const ok = await p.removePet(pet.id!); if (ok) onGone(name); else setBusy(false); }}>Oui, retirer {name}</button>
              <button type="button" className={LINK} disabled={busy} onClick={() => setLeaving(false)}>Garder {name}</button>
            </div>
          </div>
          : <button type="button" className={LINK} onClick={() => setLeaving(true)}>Retirer {name} de ma page</button>}
      </div>
    </div>
  );
}

/** Une réponse courte qui s'écrit : un nom, une race, un âge. */
function Field({ label, value, help, species, number, required, saving, onSave, onClose }: { label: string; value: string; help?: string; species?: string; number?: boolean; required?: boolean; saving: boolean; onSave: (v: string) => void; onClose: () => void }) {
  const id = useId();
  const [v, setV] = useState(value);
  const next = v.trim();
  const ok = next !== value.trim() && (!required || !!next) && (!number || next === "" || (/^\d{1,3}$/.test(next) && Number(next) <= 120));
  useEffect(() => { document.getElementById(id)?.focus({ preventScroll: true }); }, [id]);
  return (
    <form className="mt-3.5 border-t border-border pt-4 font-body" onSubmit={(e) => { e.preventDefault(); if (ok && !saving) onSave(next); }}>
      <label htmlFor={id} className="mb-1.5 block text-muted-foreground">{label}</label>
      {species
        ? <BreedAutocompleteInput id={id} species={species} value={v} onChange={setV} maxLength={50} className={FIELD} />
        : <Input id={id} value={v} onChange={(e) => setV(e.target.value)} inputMode={number ? "numeric" : undefined} maxLength={number ? 3 : 50} autoComplete="off" className={FIELD} />}
      {help && <p className="mt-1.5 text-[16px] text-muted-foreground">{help}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <Button type="submit" variant="outline" size="lg" disabled={!ok || saving}>C'est bon</Button>
        <button type="button" className={LINK} disabled={saving} onClick={onClose}>Fermer</button>
      </div>
    </form>
  );
}

const BLANK: Omit<Pet, "species" | "name"> = { breed: "", age: null, photo_url: "", character: "", alone_duration: null, walk_duration: null, medication: "", food: "", special_needs: "", activity_level: null, owner_breed_note: "" };

/** Un nouvel animal : qui, et son nom. Le reste peut attendre. */
function Nouveau({ p, onAdded, onClose }: { p: Page; onAdded: (id: string, name: string) => void; onClose?: () => void }) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const suggest = useAlmaPetSuggestion();
  const [species, setSpecies] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(true);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const who = SPECIES.find((s) => s.id === species)?.label;
  useEffect(() => { if (species) field.current?.focus({ preventScroll: true }); }, [species]);
  const add = async () => {
    if (!species || !name.trim() || busy) return;
    setBusy(true);
    const pet: Pet = { ...BLANK, species, name: name.trim() };
    const added = await p.addPet(pet);
    setBusy(false);
    if (!added) return;
    trackProfileSaved("owner", "page:animal-ajout", { species, name });
    void suggest({ name: pet.name, species, breed: "" });
    onAdded(added, petSaid(pet));
  };
  return (
    <form data-animal-nouveau onSubmit={(e) => { e.preventDefault(); void add(); }}>
      <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[21px]">{p.pets.length ? "Chez nous, il y a aussi " : "Chez nous, il y a "}<Word text={who ?? "un animal, à vous de dire lequel"} said={!!who} open={choosing} onToggle={() => setChoosing(!choosing)} after="." /></p>
      {choosing && (
        <div role="group" aria-label="Qui est-ce ?" className="mt-3.5 border-t border-border pt-4">
          <p className="mb-1 text-muted-foreground">Qui est-ce ?</p>
          <div className="-ml-3 flex flex-col items-start sm:grid sm:grid-cols-2 sm:justify-items-start">
            {SPECIES.map((s) => <Pick key={s.id} on={species === s.id} onClick={() => { setSpecies(s.id); setChoosing(false); }}>{s.label}</Pick>)}
          </div>
        </div>
      )}
      {species && !choosing && (
        <div className="mt-4">
          <label htmlFor={id} className="mb-1.5 block font-medium">Son nom</label>
          <Input ref={field} id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoComplete="off" className={FIELD} />
          <p className="mt-1.5 text-[16px] text-muted-foreground">Seul le nom est nécessaire. Le reste peut attendre.</p>
          <Button type="submit" variant="outline" size="lg" className="mt-3" disabled={!name.trim() || busy}>{busy ? "J'enregistre" : "C'est bon"}</Button>
        </div>
      )}
      {onClose && <div><button type="button" className={LINK} disabled={busy} onClick={onClose}>Revenir à mes animaux</button></div>}
    </form>
  );
}
