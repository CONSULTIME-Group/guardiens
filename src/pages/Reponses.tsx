/** Lot PRF4 : les réponses détaillées du membre, en phrases à toucher (où et quand je garde, ma façon de garder, quand je confie ma maison). */
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import LoadFailed from "@/components/shared/LoadFailed";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import OtherPassionsField from "@/components/profile/OtherPassionsField";
import AiSuggestButton from "@/components/profile/AiSuggestButton";
import AlerteFrance from "@/components/ma-page/AlerteFrance";
import Gouts from "@/components/ma-page/Gouts";
import Phrase, { Done, LINK, Word } from "@/components/ma-page/Phrase";
import { Writer } from "@/components/ma-page/Textes";
import { usePhrases } from "@/components/ma-page/usePhrases";
import { useMaPage } from "@/hooks/useMaPage";
import { UNSAID, goesAllOverFrance, goesFar, type WordKey } from "@/lib/maPage";
import { sentenceList } from "@/lib/fiche/regles";
import { tasteLabel } from "@/lib/tastes";
import type { AnswersTarget, AnswersView } from "@/lib/reponses";
import banc from "@/assets/aquarelles/arrivee-banc-360.webp";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import gardes from "@/assets/aquarelles/univers-gardes-320.webp";

const HEAD: Record<AnswersView, { title: string; art: string }> = {
  garder: { title: "Où et quand je garde", art: gardes },
  facon: { title: "Ma façon de garder", art: bonjour },
  confier: { title: "Quand je confie ma maison", art: banc },
};
type Page = ReturnType<typeof useMaPage>;
type Control = ReturnType<typeof usePhrases>;

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="mt-9">
    <h2 className="mb-2 font-heading text-[25px] font-semibold leading-tight lg:text-[28px]">{title}</h2>
    {children}
  </section>
);
const Note = ({ children }: { children: ReactNode }) => <p className="mt-1.5 text-[16px] text-muted-foreground">{children}</p>;

export default function Reponses({ target }: { target: AnswersTarget }) {
  const p = useMaPage();
  const navigate = useNavigate();
  if (p.failed) return <div className="mx-auto max-w-[620px] px-5 py-10"><LoadFailed what="Vos réponses n'ont pas pu s'ouvrir." onRetry={p.retry} /></div>;
  if (!p.ready || !p.user) return <ProfileSkeleton />;
  if (target.view === "gouts") return <Gouts tastes={p.tastes} saving={p.saving} onSave={p.saveTastes} onBack={() => navigate("/profile")} />;
  return <Answers key={`${target.view}:${target.word}`} p={p} view={target.view} word={target.word} />;
}

function Answers({ p, view, word }: { p: Page; view: AnswersView; word: WordKey | null }) {
  const c = usePhrases(p, word);
  useEffect(() => { if (!word) window.scrollTo({ top: 0 }); }, [word]);
  const { title, art } = HEAD[view];
  return (
    <div className="mx-auto max-w-[760px] px-5 pb-32 pt-3 text-[17px] leading-normal text-foreground lg:pb-14" data-reponses={view}>
      <PageMeta title={`${title} | Guardiens`} description="Vos réponses, à changer quand vous voulez." path="/profile" noindex />
      <Link to="/profile" className={LINK}>Ma page</Link>
      <header className="mb-6 mt-1 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-balance font-heading text-[33px] font-semibold leading-[1.12] lg:text-[42px]">{title}</h1>
          <p className="mt-2 text-muted-foreground">Touchez un mot pour le changer.</p>
        </div>
        <img src={art} alt="" className="h-[108px] w-[116px] shrink-0 object-contain lg:h-[150px] lg:w-[170px]" />
      </header>
      {view === "garder" ? <Garder p={p} c={c} /> : view === "facon" ? <Facon p={p} c={c} /> : <Confier p={p} c={c} />}
    </div>
  );
}

function Garder({ p, c }: { p: Page; c: Control }) {
  const zones = p.answers.sitter.travel_zones;
  return (
    <>
      <Phrase c={c} parts={["En ce moment : ", { word: "dispo" }, "."]} />
      <Phrase className="mt-5" c={c} parts={["Je pars volontiers ", { word: "lieux" }, ", pour ", { word: "duree" }, " ou plus, ", { word: "frequence" }, "."]} />
      {goesFar(zones) && <AlerteFrance offer={goesAllOverFrance(zones)} />}
      <Phrase className="mt-5" c={c} parts={["Prévenez-moi ", { word: "preavis" }, " avant. J'aime surtout ", { word: "environnements" }, "."]} />
    </>
  );
}

function Facon({ p, c }: { p: Page; c: Control }) {
  const me = p.answers.sitter;
  const together = me.sitter_type === "Couple" || me.sitter_type === "Famille";
  return (
    <>
      <Phrase c={c} parts={["Je viens ", { word: "type" }, ", ", { word: "transport" }, ". Pendant la garde, je suis là ", { word: "presence" }, ". Côté tabac : ", { word: "tabac" }, "."]} />
      {together && <FreeText label="Qui m'accompagne" value={me.accompanied_by} max={200} rows={2} placeholder="Mon mari, et nos deux enfants de 8 et 11 ans." saving={p.saving} onSave={(accompanied_by) => p.saveText({ side: "sitter", patch: { accompanied_by } })} />}
      <Phrase className="mt-5" c={c} parts={["Avant la garde, je préfère ", { word: "arrivee" }, "."]} />
      <Part title="Mon rythme"><Phrase c={c} parts={["Mon quotidien est ", { word: "rythme" }, ". J'aime ", { word: "habitudes" }, ". Je parle ", { word: "langues" }, "."]} /></Part>
      <Part title="Ce qui me convient"><Phrase c={c} parts={["Beaucoup d'animaux, ou des animaux de ferme : ", { word: "ferme" }, ". Recevoir une visite pendant la garde : ", { word: "visite" }, "."]} /></Part>
      <Part title="Ce que je préfère éviter">
        <Phrase c={c} parts={["Je préfère éviter ", { word: "eviter" }, "."]} />
        <Note>Ces annonces restent visibles, plus bas dans vos suggestions.</Note>
      </Part>
      <Part title="Ce que j'aime">
        {p.tastes.length > 0 && <p className="font-heading text-[20px] font-medium leading-[1.8] lg:text-[21px]">{`${sentenceList(p.tastes.map((t) => tasteLabel(t).toLowerCase()))}.`.replace(/^./, (l) => l.toUpperCase())}</p>}
        <Link to="/profile?focus=interests" className={LINK}>{p.tastes.length ? "Changer mes goûts" : "Choisir mes goûts"}</Link>
        <div className="mt-3"><OtherPassionsField table="sitter_profiles" initial={me.other_passions ?? []} /></div>
      </Part>
    </>
  );
}

function Confier({ p, c }: { p: Page; c: Control }) {
  const home = p.answers.owner;
  return (
    <>
      <Phrase c={c} parts={["J'aimerais une présence ", { word: "attente" }, ", et des nouvelles ", { word: "nouvelles" }, ". Avant la garde, je préfère ", { word: "avant" }, "."]} />
      <Note>Se rencontrer reste toujours facultatif.</Note>
      <Part title="Le gardien de mes rêves"><Phrase c={c} parts={["Plutôt ", { word: "ideal" }, ". Avoir déjà gardé ce type d'animal est ", { word: "habitue" }, ". Chez nous, c'est ", { word: "ambiance" }, "."]} /></Part>
      <Part title="Dans la maison"><Phrase c={c} parts={["Vous pouvez profiter ", { word: "espaces" }, ". Recevoir des amis : ", { word: "amis" }, ". Les laisser dormir : ", { word: "dormir" }, ". Fumer : ", { word: "fumer" }, "."]} /></Part>
      <Part title="Un mot de plus">
        <FreeText label="Ce que j'aimerais en plus de la garde" value={home.specific_expectations} max={2000} placeholder="Arroser les tomates, relever le courrier." ai="specific_expectations" saving={p.saving} onSave={(specific_expectations) => p.saveText({ side: "owner", patch: { specific_expectations } })} />
        <FreeText label="Ce qu'il faut savoir sur la vie à la maison" value={home.rules_notes} max={2000} placeholder="Un barbecue entre amis, avec plaisir. Les grandes fêtes, plutôt ailleurs." ai="rules_notes" saving={p.saving} onSave={(rules_notes) => p.saveText({ side: "owner", patch: { rules_notes } })} />
      </Part>
    </>
  );
}

/** Un texte libre : lu tel quel, écrit sur place. Vide, il se propose sans insister. */
function FreeText({ label, value, max, rows = 4, placeholder, ai, saving, onSave }: { label: string; value: string; max: number; rows?: number; placeholder: string; ai?: string; saving: boolean; onSave: (text: string) => Promise<boolean> }) {
  const [writing, setWriting] = useState(false);
  const [kept, setKept] = useState(false);
  const text = value.trim();
  return (
    <div className="mt-4">
      <p className="mb-1 font-medium">{label}</p>
      {writing
        ? <Writer label={label} value={value} max={max} rows={rows} placeholder={placeholder} saving={saving} onSave={async (t) => { const ok = await onSave(t); setKept(ok); return ok; }} onClose={() => setWriting(false)}
          tools={ai ? (set, current) => <div className="mt-2"><AiSuggestButton field={ai} currentValue={current} onSuggestion={set} /></div> : undefined} />
        : text
          ? <><p className="whitespace-pre-line break-words font-heading text-[19px] font-medium leading-[1.6]">{text}</p><button type="button" className={LINK} aria-label={`Changer : ${label}`} onClick={() => { setKept(false); setWriting(true); }}>Changer</button></>
          : <p className="font-heading text-[20px] font-medium"><Word text={label === "Qui m'accompagne" ? UNSAID : "Ajouter une précision"} said={false} open={false} onToggle={() => { setKept(false); setWriting(true); }} /></p>}
      {kept && !writing && <Done />}
    </div>
  );
}
