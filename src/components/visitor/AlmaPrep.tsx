/**
 * Lot ALM12 (25/12/2026, maquette https://claude.ai/artifact/LjwUAPGtyccUYqg8swAW1h,
 * « ok go » de Jérémie) : le titre de la future annonce s'écrit sous les yeux du
 * visiteur, une question à la fois. Chaque mot vert se touche pour le changer.
 * Aucun appel à l'IA. Alma n'a que son prénom ici : on la voit à l'entrée et à la
 * fin. Règles et textes : src/lib/visitorPrep.ts.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { parisToday } from "@/lib/almaPublish";
import { currentDressing } from "@/lib/seasonDressing";
import { geocodeCity } from "@/lib/geocode";
import { countMembersNearby } from "@/lib/membersNearby";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { shownHomeWording } from "@/lib/homeVariant";
import type { PrepStart } from "@/lib/homeInvite";
import {
  cleanPrepCity, cleanPrepFree, prepChoices, prepDestination, prepSubject, prepWhen,
  type PrepAnswers, type PrepKind,
} from "@/lib/visitorPrep";
import { atCity, ofCity } from "../../../supabase/functions/_shared/bro1-copy.ts";
import course from "@/assets/aquarelles/alma-course-396.webp";

export type PrepEntry = "heros" | "pastille" | "page";
type Step = "envie" | "quoi" | "ville" | "quand" | "pret";
interface State { kind: PrepKind | null; answers: PrepAnswers; writing: boolean }

const EMPTY: PrepAnswers = { what: [], when: null, city: "" };
const DOORS: ReadonlyArray<{ key: string; label: string; kind: PrepKind | null; what?: string[] }> = [
  { key: "maison", label: "Faire garder ma maison", kind: "maison" },
  { key: "aide", label: "Demander un coup de main", kind: "aide" },
  { key: "sortie", label: "Une sortie", kind: "sortie" },
  { key: "balade", label: "Une balade", kind: "sortie", what: ["balade"] },
  { key: "garder", label: "Garder une maison", kind: null },
];
/** Une remarque d'Alma quand le sujet s'y prête. */
const REMARK: Record<string, string> = {
  chat: "La maison et le chat, c'est noté.",
  neige: "À deux, ça va plus vite.",
  meuble: "À deux, ça va plus vite.",
  cartes: "Je mélange, vous distribuez.",
  chiens: "J'ai déjà ma laisse.",
};
const READY: Record<PrepKind, { say: string; next: string; keep: string }> = {
  maison: { say: "Votre annonce prend forme.", next: "Il restera vos dates et une photo.", keep: "Garder mon annonce" },
  aide: { say: "Votre annonce est prête.", next: "Vous la relisez avant de publier.", keep: "Garder mon annonce" },
  sortie: { say: "Votre sortie est prête.", next: "Vous choisirez le jour et le lieu.", keep: "Garder ma sortie" },
};
const PLACEHOLDER: Record<PrepKind, string> = { maison: "Chevaux à garder", aide: "Piano à accorder", sortie: "Soirée jeux de rôle" };
const CHIP = "min-h-[48px] rounded-2xl bg-primary/10 px-4 text-left text-[16px] font-semibold text-primary hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const WORD = "border-b-2 border-primary/40 text-left text-primary hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const stepOf = ({ kind, answers }: State): Step =>
  !kind ? "envie" : !answers.what.length && !answers.free ? "quoi" : !answers.city ? "ville" : !answers.when ? "quand" : "pret";

/** Dernière annonce gardée : « Retour » depuis l'inscription la retrouve en rouvrant Alma. */
let kept: State | null = null;
export const forgetKeptPrep = () => { kept = null; };

export default function AlmaPrep({ start, city = "", entry, onLeave, close }: {
  start?: PrepStart | null;
  /** Commune déjà connue (recherche de l'accueil, page d'une ville). */
  city?: string;
  entry: PrepEntry;
  /** Appelé quand un lien quitte la conversation. */
  onLeave?: () => void;
  close: ReactNode;
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const known = cleanPrepCity(city);
  const [state, setState] = useState<State>(() => kept ?? {
    kind: start?.kind ?? null, answers: { ...(start?.answers ?? EMPTY), city: start?.answers.city || known }, writing: false,
  });
  const [text, setText] = useState("");
  const [members, setMembers] = useState<number | null>(null);
  const sayRef = useRef<HTMLParagraphElement>(null);
  const first = useRef(true);
  const { kind, answers, writing } = state;
  const step = stepOf(state);
  const winter = currentDressing() === "hiver";
  const meta = { entry, wording: shownHomeWording() };

  useEffect(() => {
    void trackEvent("visitor_prep_step", { source: window.location.pathname, metadata: { step, kind, ...meta } });
    if (first.current) { first.current = false; return; }
    sayRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, kind]);

  // Le vrai nombre de membres autour ; rien ne s'affiche tant qu'il est inconnu.
  useEffect(() => {
    setMembers(null);
    if (!answers.city) return;
    let alive = true;
    void (async () => {
      try {
        const geo = await geocodeCity(answers.city, "France");
        const n = geo ? await countMembersNearby({ lat: Number(geo.lat.toFixed(2)), lng: Number(geo.lng.toFixed(2)) }) : null;
        if (alive) setMembers(n);
      } catch { /* le compte reste inconnu */ }
    })();
    return () => { alive = false; };
  }, [answers.city]);

  const set = (patch: Partial<PrepAnswers>) => { setText(""); setState((s) => ({ ...s, writing: false, answers: { ...s.answers, ...patch } })); };
  const pickDoor = (d: (typeof DOORS)[number]) => {
    void trackEvent("visitor_prep_door", { source: window.location.pathname, metadata: { door: d.key, ...meta } });
    if (!d.kind) { onLeave?.(); navigate("/annonces"); return; }
    setState({ kind: d.kind, writing: false, answers: { ...EMPTY, what: d.what ?? [], city: known } });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === "ville") { const c = cleanPrepCity(text); if (c.length > 1) set({ city: c }); return; }
    const free = cleanPrepFree(text);
    if (free.length > 2) set({ free, what: [] });
  };

  const whens = kind ? prepWhen(kind, parisToday()) : [];
  const when = whens.find((o) => o.key === answers.when)?.label ?? "";
  const remark = answers.free ? "" : REMARK[answers.what[answers.what.length - 1] ?? ""] ?? "";
  const say = step === "envie" ? "Qu'est-ce qui vous ferait plaisir\u00a0?"
    : step === "quoi" ? (writing ? "Écrivez-le comme ça vous vient." : "Plus précisément\u00a0?")
    : step === "ville" ? `${remark || "C'est noté."} Dans quelle ville\u00a0?`
    : step === "quand" ? "Et pour quand\u00a0?"
    : `${READY[kind!].say} Un mot à changer\u00a0? Touchez-le.`;
  const choices = step === "envie" ? DOORS.map((d) => ({ key: d.key, label: d.label, pick: () => pickDoor(d) }))
    : step === "quoi" && !writing && kind ? [
        ...prepChoices(kind, winter).map((o) => ({ ...o, pick: () => set({ what: o.key.split("."), free: undefined }) })),
        { key: "autre-chose", label: "Autre chose", pick: () => setState((s) => ({ ...s, writing: true })) },
      ]
    : step === "quand" ? whens.map((o) => ({ ...o, pick: () => set({ when: o.key }) })) : [];
  const asksText = step === "ville" || (step === "quoi" && writing);
  // « à Annecy », « au Havre » : la préposition reste hors du mot à toucher.
  const at = answers.city ? atCity(answers.city) : "";
  const cut = at.indexOf(" ") + 1;
  const field = step === "ville" ? "Votre ville" : "Votre annonce";

  return (
    <div className="flex min-w-0 flex-col gap-4 px-5 pb-6 pt-3" data-testid="alma-prep">
      <div className="flex min-h-[44px] items-center justify-between gap-4">
        <p className="font-heading text-[19px] font-semibold italic text-primary">Alma</p>
        {close}
      </div>
      <p ref={sayRef} tabIndex={-1} aria-live="polite" className="-mt-2 text-[18px] font-medium leading-[1.4] text-foreground outline-none">{say}</p>

      {kind && step !== "quoi" && (
        <div className="rounded-[20px] bg-accent px-[22px] pb-[22px] pt-[18px]" data-testid="alma-prep-title">
          <p className="mb-1.5 text-[14px] text-muted-foreground">{kind === "sortie" ? "Votre sortie" : "Votre annonce"}</p>
          <p className="break-words font-heading text-[25px] font-semibold leading-[1.45] text-foreground">
            <button type="button" className={WORD} onClick={() => set({ what: [], free: undefined })}>{prepSubject(kind, answers)}</button>
            {answers.city && <> {at.slice(0, cut)}<button type="button" className={WORD} onClick={() => { set({ city: "" }); setText(answers.city); }}>{at.slice(cut)}</button></>}
            {when && <>, <button type="button" className={WORD} onClick={() => set({ when: null })}>{when.charAt(0).toLowerCase() + when.slice(1)}</button></>}
            {step !== "pret" && <span aria-hidden="true" className="ml-2 inline-block h-[26px] w-[84px] animate-pulse rounded-[9px] bg-primary/20 align-[-4px] motion-reduce:animate-none" />}
          </p>
        </div>
      )}

      {choices.length > 0 && (
        <div role="group" aria-label={say} className="flex flex-wrap gap-2">
          {choices.map((c) => <button key={c.key} type="button" className={CHIP} onClick={c.pick}>{c.label}</button>)}
        </div>
      )}

      {asksText && kind && (
        <form onSubmit={submit} className="flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} aria-label={field} maxLength={step === "ville" ? 50 : 60}
            autoComplete={step === "ville" ? "address-level2" : "off"} placeholder={step === "ville" ? field : PLACEHOLDER[kind]}
            className="h-[54px] min-w-0 flex-1 rounded-2xl border-border bg-muted/60 text-[17px]" />
          <button type="submit"
            className="h-[54px] shrink-0 rounded-2xl bg-primary px-5 text-[16px] font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            Continuer
          </button>
        </form>
      )}

      {step === "pret" && kind && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <p className="min-w-0 flex-1 text-[16px] leading-[1.45] text-foreground">
              {members !== null && members > 0 && <><strong>{members} {members > 1 ? "membres" : "membre"}</strong> autour {ofCity(answers.city).replace("’", "'")} {members > 1 ? "pourront" : "pourra"} la lire. </>}
              {READY[kind].next}
            </p>
            <img src={course} alt="" width={396} height={265} className="alma-file h-auto w-[132px] shrink-0" />
          </div>
          <Button asChild className="h-[56px] w-full rounded-full text-[18px]">
            <Link to={homeCtaTarget(prepDestination(kind, answers), isAuthenticated)} onClick={() => {
              kept = state;
              void trackEvent("visitor_prep_kept", { source: window.location.pathname, metadata: { kind, what: answers.what, free: !!answers.free, when: answers.when, has_city: !!answers.city, ...meta } });
              onLeave?.();
            }}>{READY[kind].keep}</Link>
          </Button>
        </div>
      )}
      <style>{`@keyframes almaFile{from{transform:translateX(-60px);opacity:0}to{transform:none;opacity:1}}.alma-file{animation:almaFile .6s cubic-bezier(.2,.9,.3,1) both}@media (prefers-reduced-motion:reduce){.alma-file{animation:none}}`}</style>
    </div>
  );
}
