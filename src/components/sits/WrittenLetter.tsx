/**
 * Lot POST2 : la fenêtre « le gardien écrit ». L'envoi, les refus et les rappels restent dans
 * ApplicationModal ; ici, le mot, les réponses à toucher et la relecture d'Alma.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analytics";
import { trackCowrite } from "@/lib/alma/cowrite";
import { petsWord } from "@/lib/fiche1";
import { pinceauProps } from "@/lib/lookPreview";
import { ALMA_REVIEW_MIN, answerSentences, letterGreeting, type LetterAnswers, type LetterContext } from "@/lib/writtenLetter";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phone: boolean;
  sitId: string;
  /** Prénom affiché, ou vide quand le propriétaire n'en a pas. */
  owner: string;
  petNames: string[];
  petSpecies: (string | null | undefined)[];
  context: LetterContext;
  note: string;
  onNote: (note: string) => void;
  answers: LetterAnswers;
  onAnswers: (answers: LetterAnswers) => void;
  /** Version d'Alma gardée par le gardien, pour la mesure. */
  onAlmaTaken: (version: string | null) => void;
  nudged: boolean;
  sending: boolean;
  onSend: () => void;
  /** Avertissement au-dessus du mot, conseils sous le mot, rappels sous les réponses. */
  above?: ReactNode;
  underNote?: ReactNode;
  below?: ReactNode;
}

const LINK = "flex min-h-[44px] w-fit items-center text-left text-[16px] text-primary underline underline-offset-4 disabled:no-underline disabled:opacity-70";

function Choice<T extends string>({ label, options, value, onPick, multi }: {
  label: string; options: { value: T; label: string }[]; value: T[]; onPick: (v: T) => void; multi?: boolean;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 text-[17px] font-semibold text-foreground">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => onPick(o.value)}
              className={`inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border-[1.5px] px-3 text-left text-[16px] text-foreground ${on ? "border-primary bg-primary/10 font-semibold" : "border-[#CFC4B3] bg-card"}`}>
              {on ? <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> : multi ? <Plus className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> : null}
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Les mots changés par Alma ressortent, pour comparer d'un coup d'œil. */
function Compared({ mine, version }: { mine: string; version: string }) {
  const known = new Set(mine.split(/\s+/));
  return <>{version.split(/(\s+)/).map((w, i) => (!w.trim() || known.has(w) ? w : <mark key={i} className="rounded bg-primary/15 px-0.5 text-foreground">{w}</mark>))}</>;
}

type Review =
  | { state: "idle" | "loading" | "correct" | "none" | "failed" | "limit" }
  | { state: "ready"; version: string }
  | { state: "taken"; mine: string };

export default function WrittenLetter({
  open, onOpenChange, phone, sitId, owner, petNames, petSpecies, context, note, onNote, answers, onAnswers,
  onAlmaTaken, nudged, sending, onSend, above, underNote, below,
}: Props) {
  const [review, setReview] = useState<Review>({ state: "idle" });
  const [question, setQuestion] = useState<string | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const latestNote = useRef(note);
  latestNote.current = note;
  const ownerSubject = owner || "Le propriétaire";
  const names = petNames.map((n) => n?.trim()).filter(Boolean);
  const species = petSpecies.filter(Boolean);
  // « Avez-vous l'habitude des chats ? » ; plusieurs espèces donnent « des animaux », aucune : pas de question.
  const word = petsWord(species.length === 1 ? [species[0], species[0]] : species);
  const placeholder = [
    "Qui êtes-vous ?",
    names.length || species.length ? `Avez-vous l'habitude des ${word} ?` : "",
    names.length > 0 && names.length <= 3
      ? `Qu'est-ce qui vous donne envie de garder ${names.length > 1 ? `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}` : names[0]} ?`
      : "Qu'est-ce qui vous donne envie de faire cette garde ?",
  ].filter(Boolean).join(" ");

  useEffect(() => {
    const el = noteRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, note ? 60 : phone ? 146 : 118)}px`;
  }, [note, open, phone, review.state]);

  const canReview = note.trim().length >= ALMA_REVIEW_MIN;
  const seenRef = useRef(false);
  useEffect(() => {
    if (!open || !canReview || seenRef.current) return;
    seenRef.current = true;
    trackCowrite("shown", "candidature", { sit_id: sitId, mode: "relecture" });
  }, [open, canReview, sitId]);

  const askAlma = async () => {
    const mine = note.trim();
    setReview({ state: "loading" });
    setQuestion(null);
    try {
      const { data, error } = await supabase.functions.invoke("rework-application-note", { body: { sit_id: sitId, text: mine } });
      // Le mot a changé pendant la lecture : la réponse ne lui correspond plus.
      if (latestNote.current.trim() !== mine) { setReview({ state: "idle" }); return; }
      if (error) {
        const status = (error as { context?: { status?: number } }).context?.status;
        setReview({ state: status === 429 ? "limit" : "failed" });
        return;
      }
      const res = (data ?? {}) as { version?: string | null; question?: string | null; reason?: string };
      setQuestion(res.question?.replace(/\s\?$/, "\u00a0?") ?? null);
      setReview(res.version ? { state: "ready", version: res.version } : { state: res.reason === "correct" ? "correct" : "none" });
    } catch {
      setReview({ state: "failed" });
    }
  };
  const choose = (choice: "alma" | "mine") => {
    if (review.state !== "ready") return;
    void trackEvent("application_note_choice", { metadata: { sit_id: sitId, choice } });
    if (choice === "mine") { setReview({ state: "idle" }); return; }
    trackCowrite("used", "candidature", { sit_id: sitId, mode: "relecture" });
    onAlmaTaken(review.version);
    setReview({ state: "taken", mine: note });
    onNote(review.version);
  };
  const back = () => {
    if (review.state !== "taken") return;
    onNote(review.mine);
    onAlmaTaken(null);
    setReview({ state: "idle" });
  };

  const sentences = answerSentences(answers, context);
  const set = (patch: Partial<LetterAnswers>) => onAnswers({ ...answers, ...patch });
  const says: Partial<Record<Review["state"], string>> = {
    correct: "Alma n'a rien à corriger.",
    none: "Alma n'a pas de meilleure version. Gardez votre mot.",
    failed: "Alma n'a pas pu relire. Votre mot est prêt à partir.",
    limit: "Alma a déjà beaucoup relu cette heure-ci. Votre mot est prêt à partir.",
  };

  const letter = (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="rounded-2xl border-[1.5px] border-[#CFC4B3] bg-card p-4 focus-within:border-primary">
        <p className="m-0 text-[17px] text-foreground">{letterGreeting(owner)}</p>
        <label htmlFor="application-message" className="sr-only">Votre mot</label>
        <textarea
          id="application-message"
          ref={noteRef}
          value={note}
          maxLength={4000}
          onChange={(e) => {
            onNote(e.target.value);
            if (review.state !== "loading") setReview({ state: "idle" });
            setQuestion(null);
          }}
          style={{ minHeight: note ? undefined : phone ? 146 : 118 }}
          placeholder={placeholder}
          className="mt-2 block w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[17px] leading-relaxed text-foreground outline-none placeholder:text-[#6B665C]"
        />
        {sentences.length > 0 && (
          <p className="m-0 mt-2 border-t border-border pt-3 text-[16px] leading-relaxed text-foreground/85" data-testid="letter-answers">{sentences.join(" ")}</p>
        )}
      </div>
      {nudged && !note.trim() && (
        <p role="status" data-testid="letter-nudge" className="m-0 rounded-xl bg-primary/5 p-4 text-[16px] leading-relaxed text-foreground">
          {ownerSubject} n'a encore rien de vous. Une phrase suffit : qui vous êtes, ou pourquoi cette garde. Vous pouvez aussi envoyer votre candidature ainsi.
        </p>
      )}
      {canReview && (review.state === "idle" || review.state === "loading") && (
        <button type="button" onClick={() => void askAlma()} disabled={review.state === "loading"} className={`${LINK} font-semibold`} data-testid="letter-alma">
          {review.state === "loading" ? "Alma relit…" : "Demander à Alma de relire mon mot"}
        </button>
      )}
      <div aria-live="polite" className="empty:hidden">
        {(review.state === "ready" || review.state === "taken" || says[review.state] || question) && (
          <div data-testid="letter-review" className="rounded-xl bg-primary/5 p-4 text-[16px] leading-relaxed text-foreground">
            {review.state === "ready" && (
              <>
                <p className="m-0 font-semibold">Alma propose :</p>
                <p className="m-0 mt-1 whitespace-pre-line" data-testid="letter-version"><Compared mine={note} version={review.version} /></p>
                <div className="mt-1 flex flex-wrap gap-x-5">
                  <button type="button" onClick={() => choose("alma")} className={`${LINK} font-semibold`}>Prendre cette version</button>
                  <button type="button" onClick={() => choose("mine")} className={LINK}>Garder mon mot</button>
                </div>
              </>
            )}
            {review.state === "taken" && (
              <div className="flex flex-wrap items-center gap-x-4">
                <span>La version d'Alma est dans votre mot.</span>
                <button type="button" onClick={back} className={LINK}>Revenir à la mienne</button>
              </div>
            )}
            {says[review.state] && <p className="m-0">{says[review.state]}</p>}
            {question && <p className="m-0 mt-1" data-testid="letter-question">Alma vous demande : {question}</p>}
          </div>
        )}
      </div>
      {underNote}
    </div>
  );

  const taps = (
    <div className="flex min-w-0 flex-col gap-5">
      {context.window && (
        <div className="flex flex-col gap-3">
          <Choice
            label={context.window.question}
            options={[{ value: "all", label: "Oui, toutes" }, { value: "part", label: "Une partie" }]}
            value={answers.dates ? [answers.dates] : []}
            onPick={(v) => set({ dates: answers.dates === v ? null : v })}
          />
          {answers.dates === "part" && (
            <input
              aria-label="Vos dates"
              value={answers.part}
              maxLength={120}
              onChange={(e) => set({ part: e.target.value })}
              placeholder="Vos dates, par exemple du 15 au 20"
              className="min-h-[46px] w-full rounded-xl border-[1.5px] border-[#CFC4B3] bg-card px-3 text-[16px]"
            />
          )}
        </div>
      )}
      <Choice
        label="Qui vient ?"
        options={[{ value: "one", label: "Une personne" }, { value: "two", label: "Deux personnes" }, { value: "family", label: "En famille" }]}
        value={answers.who ? [answers.who] : []}
        onPick={(v) => set({ who: answers.who === v ? null : v })}
      />
      {context.companions && (
        <Choice
          multi
          label="Voulez-vous le préciser ?"
          options={[{ value: "yes", label: `Je voyage avec ${context.companions}` }]}
          value={answers.companions ? ["yes"] : []}
          onPick={() => set({ companions: !answers.companions })}
        />
      )}
      <Choice
        label="Comment venez-vous ?"
        options={[{ value: "car", label: "En voiture" }, { value: "train", label: "En train ou en car" }, { value: "open", label: "À voir ensemble" }]}
        value={answers.travel ? [answers.travel] : []}
        onPick={(v) => set({ travel: answers.travel === v ? null : v })}
      />
      {context.askOptions.length > 0 && (
        <Choice
          multi
          label={owner ? `Vos questions à ${owner}` : "Vos questions"}
          options={context.askOptions.map((o) => ({ value: o.label, label: o.label.split(" : ")[0] }))}
          value={answers.asks}
          onPick={(v) => set({ asks: answers.asks.includes(v) ? answers.asks.filter((x) => x !== v) : [...answers.asks, v] })}
        />
      )}
      <p className="m-0 text-[16px] text-foreground/75">{ownerSubject} lira aussi votre profil.</p>
      {below}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="written-letter"
        // Au téléphone, le clavier ne couvre pas la fenêtre dès l'ouverture.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          if (phone) (e.currentTarget as HTMLElement).focus();
          else noteRef.current?.focus();
        }}
        className={phone
          ? "left-0 top-0 h-[100dvh] max-h-none w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto overflow-x-hidden rounded-none p-5 pb-0 grid-cols-[minmax(0,1fr)] content-start gap-4"
          : "max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden grid-cols-[minmax(0,1fr)] gap-6 p-8 pb-0"}
      >
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="font-heading text-[25px] font-semibold leading-tight">{owner ? `Votre candidature à ${owner}` : "Votre candidature"}</DialogTitle>
          <DialogDescription className="text-[16px] leading-relaxed text-foreground/85 [text-wrap:balance]">Elle ouvre la conversation. Vous pouvez la retirer.</DialogDescription>
        </DialogHeader>
        {above}
        {phone ? <>{letter}{taps}</> : <div className="grid grid-cols-1 gap-9 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">{letter}{taps}</div>}
        {phone ? (
          <div className="sticky bottom-0 -mx-5 border-t border-border bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3">
            <Button onClick={onSend} disabled={sending} size="lg" className="w-full" {...pinceauProps("Envoyer ma candidature")}>{sending ? "Envoi..." : "Envoyer ma candidature"}</Button>
          </div>
        ) : (
          <div className="sticky bottom-0 -mx-8 flex justify-end gap-3 border-t border-border bg-background px-8 py-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button onClick={onSend} disabled={sending}>{sending ? "Envoi..." : "Envoyer ma candidature"}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
