/** Lot MSG6 : panneau de la suite à donner. Feuille au téléphone, encart à droite du fil à l'ordinateur. */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Mic, Square, X } from "lucide-react";
import { useAlmaVoiceInput } from "@/hooks/useAlmaVoiceInput";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { trackCowrite, type CowriteMoment } from "@/lib/alma/cowrite";
import { composeNudge, composeQuestions, composeReply, composeThinking, deadlines, usualQuestions } from "@/lib/messages/nextStep";
import type { NextStepProps } from "@/components/messages/NextStep";

type View = "menu" | "answer" | "questions" | "thinking" | "review";
const FIELD = "w-full resize-none border border-[#A89A85] bg-card text-[16px] text-foreground placeholder:text-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring [field-sizing:content]";
const TITLE = "m-0 pr-11 font-heading text-[22px] font-semibold leading-tight text-foreground";

interface Props extends NextStepProps { moment: CowriteMoment; onClose: () => void; onSent: () => void }

export default function NextStepPanel({ step, name, asked, startDate, endDate, moment, onSend, onCall, onClose, onSent }: Props) {
  const mobile = useIsMobile();
  const id = useId();
  const nudge = step === "nudge" ? composeNudge(name, startDate, endDate) : "";
  const [view, setView] = useState<View>(step === "nudge" ? "review" : step === "resume" ? "menu" : "answer");
  const [from, setFrom] = useState<View | null>(null);
  const [answer, setAnswer] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [choices] = useState(() => usualQuestions(startDate));
  const [dates] = useState(() => deadlines());
  const [date, setDate] = useState<string | null>(null);
  const [prepared, setPrepared] = useState(nudge);
  const [text, setText] = useState(nudge);
  const [sending, setSending] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  // Lot MSG6b : le membre peut dicter sa propre réponse. Seule sa voix est transcrite.
  const voice = useAlmaVoiceInput((said) => setAnswer((a) => (a.trim() ? `${a.trim()} ${said}` : said).slice(0, 600)));
  const recording = voice.status === "recording";
  const busy = voice.status !== "idle";
  const stopVoice = useRef(voice.stop);
  stopVoice.current = voice.stop;
  useEffect(() => () => stopVoice.current(), []);

  useEffect(() => { if (step === "nudge") trackCowrite("used", moment); }, [step, moment]);
  // À l'ordinateur, le titre de chaque écran reçoit le focus ; au téléphone, la feuille s'en charge.
  useEffect(() => { box.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); }, [view]);

  const review = (next: string) => {
    // Revenir changer une réponse garde les retouches si le message assemblé est le même.
    if (next !== prepared) { setPrepared(next); setText(next); }
    trackCowrite("used", moment);
    setFrom(view); setView("review");
  };
  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    const ok = await onSend(text, prepared);
    setSending(false);
    if (ok) onSent();
  };
  const toggle = (q: string) => setPicked((p) => (p.includes(q) ? p.filter((x) => x !== q) : choices.filter((c) => c === q || p.includes(c))));

  const heading = view === "review" ? (step === "nudge" ? `Relancer ${name}` : `Votre message à ${name}`)
    : view === "menu" ? `La suite avec ${name}`
    : view === "thinking" ? "Dire que je réfléchis"
    : view === "questions" ? "Poser mes questions"
    : asked.length ? `Répondre à ${name}` : `Vos questions à ${name}`;

  const ticks = (
    <div role="group" aria-labelledby={`${id}-q`} className="mt-1">
      {choices.map((q) => <Tick key={q} role="checkbox" on={picked.includes(q)} onClick={() => toggle(q)}>{q}</Tick>)}
    </div>
  );
  const go = (label: string, disabled: boolean, onClick: () => void) => (
    <div className="pt-5"><Button type="button" disabled={disabled} onClick={onClick} className="h-[52px] w-full rounded-full text-[16px] font-semibold">{label}</Button></div>
  );
  const back = (to: View, label: string) => (
    <button type="button" onClick={() => setView(to)} className="mx-auto mt-3 flex min-h-11 items-center px-2.5 text-[16px] font-semibold text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{label}</button>
  );

  const body = (
    <>
      {view === "menu" && (
        <div className="mt-2">
          <Row title="Poser mes questions" hint="Arrivée, présence, rencontre" onClick={() => setView("questions")} />
          <Row title="Dire que je réfléchis" hint="Et quand je donnerai ma réponse" onClick={() => setView("thinking")} />
          <Row title="Proposer un appel" hint="Un jour et une heure à choisir" onClick={() => { trackCowrite("used", moment, { choice: "appel" }); onCall(); }} />
        </div>
      )}
      {view === "answer" && (
        <>
          {asked.length > 0 && (
            <>
              <label htmlFor={`${id}-a`} className="mt-3.5 block text-[16px] leading-snug text-foreground">
                <span className="font-semibold">{name} demande :</span>{" "}
                {asked.length === 1 ? `« ${asked[0]} »` : asked.map((q) => <span key={q} className="mt-1 block">{`« ${q} »`}</span>)}
              </label>
              <div className="mt-2.5 flex items-end gap-2">
                <textarea id={`${id}-a`} rows={1} maxLength={600} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={recording ? "Je vous écoute…" : "Votre réponse, en deux mots"} className={`${FIELD} min-h-[52px] max-h-32 min-w-0 flex-1 rounded-[26px] px-[18px] py-[13px] leading-[1.5]`} />
                {voice.supported && (
                  <button type="button" aria-label={recording ? "Terminer la dictée" : "Dicter ma réponse"} aria-pressed={recording} disabled={voice.status === "transcribing"} onClick={voice.toggle} className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${recording ? "bg-destructive text-destructive-foreground" : "bg-primary/10 text-primary hover:bg-primary/15"}`}>
                    {recording ? <Square className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
                  </button>
                )}
              </div>
              <p aria-live="polite" className={`m-0 text-[14px] leading-snug text-foreground/75 ${busy || voice.error ? "mt-1.5" : ""}`}>{recording ? "Je vous écoute. Touchez le carré quand vous avez fini." : voice.status === "transcribing" ? "J'écris ce que vous avez dit…" : voice.error}</p>
            </>
          )}
          <p id={`${id}-q`} className="m-0 mt-5 text-[16px] font-semibold leading-snug text-foreground">{asked.length ? "Et de votre côté, que voulez-vous savoir ?" : "Que voulez-vous savoir ?"}</p>
          {ticks}
          {go("Voir mon message", busy || (!answer.trim() && !picked.length), () => review(composeReply(name, asked.length, answer, picked)))}
        </>
      )}
      {view === "questions" && (
        <>
          <p id={`${id}-q`} className="m-0 mt-3.5 text-[16px] font-semibold leading-snug text-foreground">Que voulez-vous savoir ?</p>
          {ticks}
          {go("Voir mon message", !picked.length, () => review(composeQuestions(name, picked)))}
          {back("menu", "Retour")}
        </>
      )}
      {view === "thinking" && (
        <>
          <p id={`${id}-d`} className="m-0 mt-3.5 text-[16px] font-semibold leading-snug text-foreground">Quand donnerez-vous votre réponse à {name} ?</p>
          <div role="radiogroup" aria-labelledby={`${id}-d`} className="mt-1">
            {dates.map((d) => <Tick key={d.id} role="radio" on={date === d.id} onClick={() => setDate(d.id)}>{d.label}</Tick>)}
          </div>
          {go("Voir mon message", !date, () => { const d = dates.find((x) => x.id === date); if (d) review(composeThinking(name, d)); })}
          {back("menu", "Retour")}
        </>
      )}
      {view === "review" && (
        <>
          <label htmlFor={`${id}-m`} className="mt-1 block text-[15px] leading-snug text-foreground/75">Touchez le texte pour le modifier.</label>
          <textarea id={`${id}-m`} value={text} rows={7} maxLength={4000} onChange={(e) => setText(e.target.value)} className={`${FIELD} mt-3 max-h-[46dvh] min-h-[9rem] rounded-[18px] px-[18px] py-4 leading-[25px]`} />
          {go(sending ? "Envoi…" : `Envoyer à ${name}`, sending || !text.trim(), () => void send())}
          {from && back(from, from === "answer" ? "Changer mes réponses" : "Changer mes choix")}
        </>
      )}
    </>
  );

  if (mobile) {
    return (
      <Sheet open onOpenChange={(o) => { if (!o) onClose(); }}>
        <SheetContent side="bottom" overlayClassName="bg-black/45" aria-describedby={undefined} data-testid="next-step-panel" className="max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-[18px]" onOpenAutoFocus={(e) => { e.preventDefault(); box.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }); }}>
          <div ref={box}><SheetTitle tabIndex={-1} className={`${TITLE} focus:outline-none`}>{heading}</SheetTitle>{body}</div>
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <div
      ref={box}
      role="dialog"
      aria-labelledby={`${id}-t`}
      data-testid="next-step-panel"
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
      className="absolute bottom-[calc(100%+10px)] right-3 z-20 max-h-[calc(100dvh-13rem)] w-[min(460px,calc(100%-1.5rem))] overflow-y-auto rounded-[20px] border border-border bg-background px-5 pb-5 pt-4 shadow-xl"
    >
      <button type="button" aria-label="Fermer" onClick={onClose} className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-foreground/75 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-5 w-5" aria-hidden="true" /></button>
      <h2 id={`${id}-t`} tabIndex={-1} className={`${TITLE} focus:outline-none`}>{heading}</h2>
      {body}
    </div>
  );
}

function Row({ title, hint, onClick }: { title: string; hint: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[60px] w-full items-center gap-3 border-b border-border py-2.5 text-left last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold text-foreground">{title}</span><span className="block text-[15px] leading-snug text-foreground/75">{hint}</span></span>
      <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
    </button>
  );
}

function Tick({ role, on, onClick, children }: { role: "checkbox" | "radio"; on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role={role} aria-checked={on} onClick={onClick} className="flex min-h-[50px] w-full items-center gap-3 border-b border-border py-2 text-left text-[16px] leading-snug text-foreground last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center border-[1.5px] ${role === "radio" ? "rounded-full" : "rounded-[7px]"} ${on ? "border-primary bg-primary text-primary-foreground" : "border-[#A89A85]"}`}>{on && <Check className="h-4 w-4" />}</span>
      <span className="min-w-0">{children}</span>
    </button>
  );
}
