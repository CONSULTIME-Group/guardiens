/**
 * Lot ALM5 : sous la réponse d'Alma, le geste lui-même au lieu d'un lien.
 * Une situation que le geste ne couvre pas (garde confirmée, lecture en
 * échec, tout déjà réglé) rend le bouton d'origine, passé en enfant.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { trackEvent } from "@/lib/analytics";
import { getAppQueryClient } from "@/lib/appQueryClient";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { ALERT_ZONE_FULL, ALERT_ZONE_KEEP, alertZonesFull, buildAlertZoneChoices, defaultAlertZone, type AlertZoneChoice, type AlertZoneData, type AlertZoneKind } from "@/lib/alertZoneOptions";
import { useAcceptApplication } from "@/hooks/useAcceptApplication";
import type { PlatformCandidate } from "@/lib/platformCandidates";
import { removeSit } from "@/lib/removeSit";
import ChosenSitterList, { CHOSEN_SITTER_COPY, candidatesCountLine, chosenSitterNotice } from "@/components/sits/owner/ChosenSitterList";
import { defaultDeclineMessage, invitationErrorMessage, invitationFailureReason, respondSitInvitation } from "@/lib/sitInvitation";
import {
  candidatesLine, loadAlertZones, loadCandidates, loadOpenInvitations, loadOwnSits, saveAlertZone, sitIdOfPath, trackGesture, undoAlertZone, unpublishFromAlma,
  type AlmaGestureKind, type OpenInvitation, type OwnSit, type SitCandidates,
} from "@/lib/almaGestures";
import AlmaAvailabilityGesture from "./AlmaAvailabilityGesture";

const linkClass = "inline-flex min-h-11 items-center text-left text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60";
const titleClass = "font-heading text-[19px] font-semibold leading-tight text-foreground";
const textClass = "mt-2 text-[15px] leading-relaxed text-foreground/85";
const todayIso = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
const refreshPage = () => void getAppQueryClient()?.invalidateQueries();

interface GestureProps {
  userId: string;
  path: string;
  onFollow: (path: string) => void;
  /** Appelé une fois quand la carte paraît dans le dernier message. */
  onReady?: () => void;
  children: ReactNode;
}

const Card = ({ children }: { children: ReactNode }) => (
  <div className="mt-3 rounded-[20px] border border-border bg-card px-5 pb-2 pt-5" data-testid="alma-gesture">{children}</div>
);

const Done = ({ title, text, children }: { title: string; text: string; children?: ReactNode }) => (
  <div role="status" data-testid="alma-gesture-done" className="mt-3 flex items-start gap-3 rounded-[20px] bg-primary/10 p-5">
    <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-4 w-4" /></span>
    <div className="min-w-0">
      <p className={titleClass}>{title}</p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/85">{text}</p>
      {children}
    </div>
  </div>
);

const Later = ({ text, resume, onResume }: { text: string; resume: string; onResume: () => void }) => (
  <div role="status" className="mt-3">
    <p className="text-[15px] leading-relaxed text-foreground/85">{text}</p>
    <button type="button" onClick={onResume} className={linkClass}>{resume}</button>
  </div>
);

const Main = ({ busy, disabled, onClick, children }: { busy: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) => (
  <div className="pt-4">
    <Button type="button" disabled={busy || disabled} onClick={onClick} className="h-auto min-h-12 w-full whitespace-normal rounded-full text-[16px] font-semibold">{busy ? "Un instant…" : children}</Button>
  </div>
);

const Failure = ({ children }: { children: ReactNode }) => <p role="alert" className="mt-3 text-[15px] text-destructive-text">{children}</p>;

const Choice = ({ name, checked, onChange, label, detail }: { name: string; checked: boolean; onChange: () => void; label: string; detail?: string | null }) => (
  <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-2.5 ${checked ? "border-primary bg-primary/5" : "border-border"}`}>
    <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 shrink-0 accent-[hsl(var(--primary))]" />
    <span className="min-w-0">
      <span className="block text-[15px] font-semibold text-foreground">{label}</span>
      {detail && <span className="block text-[14px] text-muted-foreground">{detail}</span>}
    </span>
  </label>
);

function useShown(kind: AlmaGestureKind, ready: boolean, onReady?: () => void) {
  const seen = useRef(false);
  useEffect(() => {
    if (!ready || seen.current) return;
    seen.current = true;
    trackGesture("shown", kind);
    onReady?.();
  }, [ready, kind, onReady]);
}

/* ------------------------------ Alertes ------------------------------ */

function AlertGesture({ userId, onFollow, onReady, children }: GestureProps) {
  const [data, setData] = useState<AlertZoneData | null | undefined>(undefined);
  const [picked, setPicked] = useState<AlertZoneKind | null>(null);
  const [saved, setSaved] = useState<{ id: string; choice: AlertZoneChoice } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const choices = buildAlertZoneChoices(data);
  const usable = !!data && choices.length > 0 && !alertZonesFull(data);
  useShown("alertes", usable, onReady);

  useEffect(() => {
    let cancel = false;
    loadAlertZones().catch(() => null).then((d) => {
      if (cancel) return;
      setData(d);
      setPicked(defaultAlertZone(buildAlertZoneChoices(d)));
    });
    return () => { cancel = true; };
  }, [userId]);

  if (data === undefined) return null;
  if (saved) {
    const undo = async () => {
      setBusy(true);
      setFailed(null);
      const ok = await undoAlertZone(userId, saved.id);
      setBusy(false);
      if (!ok) { setFailed("L'alerte est toujours active. Réessayez dans un instant."); return; }
      trackGesture("done", "alertes", { choice: "annuler" });
      setSaved(null);
      refreshPage();
    };
    return (
      <Done title="Zone enregistrée" text={`Les nouvelles gardes ${saved.choice.scope} arrivent dans vos alertes par email.`}>
        <div className="flex flex-wrap gap-x-5">
          <button type="button" disabled={busy} onClick={() => void undo()} className={linkClass}>Annuler</button>
          <button type="button" onClick={() => onFollow("/mon-secteur")} className={linkClass}>Voir mes alertes</button>
        </div>
        {failed && <Failure>{failed}</Failure>}
      </Done>
    );
  }
  if (!usable) return <>{children}</>;

  const save = async () => {
    const choice = choices.find((c) => c.kind === picked);
    if (!choice || busy) return;
    setBusy(true);
    setFailed(null);
    const res = await saveAlertZone(userId, choice, data);
    setBusy(false);
    if (res.ok === false) { setFailed(res.full ? ALERT_ZONE_FULL : "L'enregistrement a échoué. Réessayez dans un instant."); return; }
    trackGesture("done", "alertes", { choice: choice.kind });
    setSaved({ id: res.id, choice });
    refreshPage();
  };

  return (
    <Card>
      <fieldset>
        <legend className={titleClass}>Votre zone d'alerte</legend>
        <p className={textClass}>Les nouvelles gardes arrivent par email. {ALERT_ZONE_KEEP}</p>
        <div className="mt-3 flex flex-col gap-2.5">
          {choices.map((c) => <Choice key={c.kind} name="alma-zone" checked={picked === c.kind} onChange={() => setPicked(c.kind)} label={c.label} detail={c.countLine} />)}
        </div>
      </fieldset>
      <Main busy={busy} disabled={!picked} onClick={() => void save()}>Enregistrer ma zone</Main>
      {failed && <Failure>{failed}</Failure>}
      <div className="mt-3 flex justify-center">
        <button type="button" onClick={() => onFollow("/mon-secteur")} className={linkClass}>Voir tous mes réglages</button>
      </div>
    </Card>
  );
}

/* ------------------------------ Annonce ------------------------------ */

type SitStep = "loading" | "ask" | "chosen" | "pick" | "confirm" | "confirmed" | "draft" | "removed" | "kept" | "link";

function SitGesture({ userId, path, onFollow, onReady, children }: GestureProps) {
  const sitId = sitIdOfPath(path);
  const [step, setStep] = useState<SitStep>("loading");
  const [sits, setSits] = useState<OwnSit[]>([]);
  const [sit, setSit] = useState<OwnSit | null>(null);
  const [candidates, setCandidates] = useState<SitCandidates | null>(null);
  const [told, setTold] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Lot SUPPR2 : le geste demandé attend la réponse à « Avez-vous choisi votre gardien ? ».
  const [wanted, setWanted] = useState<"brouillon" | "supprimer">("brouillon");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const { acceptApplication, accordDialog } = useAcceptApplication({ onAccordClosed: refreshPage });
  const answer = (value: "shown" | "yes" | "no" | "confirmed") =>
    void trackEvent("sit_remove_sitter_question", { source: "alma_conversation", metadata: { sit_id: sit?.id, answer: value } });
  useShown("annonce", step === "ask", onReady);

  useEffect(() => {
    if (!sitId) { setStep("link"); return; }
    let cancel = false;
    loadOwnSits(userId, sitId, todayIso()).catch(() => ({ kind: "link" as const })).then((s) => {
      if (cancel) return;
      if (s.kind !== "choose") { setStep(s.kind); return; }
      setSits(s.sits);
      setSit(s.sits[0]);
      setStep("ask");
    });
    return () => { cancel = true; };
  }, [userId, sitId]);

  // Qui sera prévenu, pour l'annonce choisie : lu avant tout bouton actif.
  useEffect(() => {
    if (!sit) return;
    let cancel = false;
    setCandidates(null);
    loadCandidates(sit.id).then((c) => {
      if (cancel) return;
      if (c.hasAccepted) setStep("link"); else setCandidates(c);
    }).catch(() => { if (!cancel) setStep("link"); });
    return () => { cancel = true; };
  }, [sit]);

  if (step === "loading") return null;
  if (step === "link" || (step !== "draft" && step !== "removed" && !sit)) return <>{children}</>;

  const toldLine = (notified: number, missed: number) => {
    const sent = notified > 0 ? (notified === 1 ? "La personne qui avait proposé de garder est prévenue." : `Les ${notified} personnes qui avaient proposé de garder sont prévenues.`) : "";
    return missed > 0 ? `${sent} ${missed === 1 ? "Un message n'est pas parti" : `${missed} messages ne sont pas partis`}, vous pouvez écrire depuis la messagerie.`.trim() : sent;
  };

  const run = async (choice: "brouillon" | "supprimer") => {
    if (busy || !sit) return;
    setBusy(true);
    setFailed(false);
    let ok = false;
    try {
      if (choice === "brouillon") {
        const r = await unpublishFromAlma(sit, userId);
        if (r.ok) { ok = true; setTold(toldLine(r.notified, r.failed)); }
      } else {
        const r = await removeSit({ sitId: sit.id, sitTitle: sit.title ?? "", status: "published", ownerId: userId });
        if (r.kind !== "cancel_first") { ok = true; setTold(r.kind === "withdrawn" ? toldLine(r.notified, r.failed) : ""); }
      }
    } catch { ok = false; }
    setBusy(false);
    if (!ok) { setFailed(true); return; }
    trackGesture("done", "annonce", { choice });
    setStep(choice === "brouillon" ? "draft" : "removed");
    refreshPage();
  };

  /** Des candidats ouverts : la question d'abord, puis le geste demandé. */
  const start = (choice: "brouillon" | "supprimer") => {
    if (busy || !sit) return;
    setFailed(false);
    setWanted(choice);
    if (candidates?.open.length) { answer("shown"); setStep("chosen"); return; }
    if (choice === "supprimer") setStep("confirm"); else void run("brouillon");
  };

  const pick = async (c: PlatformCandidate) => {
    if (!sit || !c.applicationId || confirmingId) return;
    setConfirmingId(c.sitterId);
    const ok = await acceptApplication({ applicationId: c.applicationId, sitId: sit.id, sitterId: c.sitterId, sitterFirstName: c.firstName });
    setConfirmingId(null);
    if (!ok) return;
    answer("confirmed");
    trackGesture("done", "annonce", { choice: "confirmer" });
    setTold(c.firstName);
    setStep("confirmed");
  };

  if (step === "confirmed") {
    return (
      <>
        <Done title="Garde confirmée" text={`${told} gardera votre maison, votre annonce ne reçoit plus de candidatures.`}>
          <button type="button" onClick={() => onFollow(`/sits/${sit!.id}`)} className={linkClass}>Voir la garde</button>
        </Done>
        {accordDialog}
      </>
    );
  }
  if (step === "draft") {
    return (
      <Done title="Annonce en brouillon" text={`${told} Vous la republiez quand vous voulez depuis Mes annonces.`.trim()}>
        <button type="button" onClick={() => onFollow("/sits")} className={linkClass}>Voir mes annonces</button>
      </Done>
    );
  }
  if (step === "removed") return <Done title="Annonce supprimée" text={told || "Elle a quitté Guardiens."} />;
  if (step === "kept") return <Later text="Entendu, votre annonce reste en ligne." resume="Revenir au choix" onResume={() => setStep("ask")} />;

  const people = candidates ? candidatesLine(candidates) : "";
  const error = failed && <Failure>Le geste a échoué, votre annonce reste en ligne. Réessayez dans un instant.</Failure>;
  const name = sit!.title?.trim() || "Votre annonce";
  const dates = formatDateRangeFr(sit!.start_date, sit!.end_date);

  if (step === "chosen") {
    const n = candidates?.open.length ?? 0;
    return (
      <Card>
        <p className={titleClass}>{CHOSEN_SITTER_COPY.question}</p>
        <p className={textClass}>{candidatesCountLine(n, dates)}</p>
        {/* Sans les prénoms, le choix se fait sur la fiche, devant les candidatures. */}
        <Main busy={busy} onClick={() => { answer("yes"); if (candidates?.people.length) setStep("pick"); else onFollow(`/sits/${sit!.id}#candidatures`); }}>{CHOSEN_SITTER_COPY.yes}</Main>
        {error}
        <div className="mt-3 flex flex-col items-center">
          <button type="button" disabled={busy} onClick={() => { answer("no"); if (wanted === "supprimer") setStep("confirm"); else void run("brouillon"); }} className={linkClass}>{CHOSEN_SITTER_COPY.no}</button>
          <button type="button" disabled={busy} onClick={() => { setFailed(false); setStep("ask"); }} className={linkClass}>Revenir en arrière</button>
        </div>
      </Card>
    );
  }

  if (step === "pick") {
    const people = candidates?.people ?? [];
    return (
      <Card>
        <p className={titleClass}>{CHOSEN_SITTER_COPY.pick}</p>
        <p className={`${textClass} mb-3`}>{chosenSitterNotice(people.length)}</p>
        <ChosenSitterList people={people} confirmingId={confirmingId} onPick={(c) => void pick(c)} />
        <div className="mt-3 flex justify-center">
          <button type="button" disabled={!!confirmingId} onClick={() => setStep("chosen")} className={linkClass}>Revenir en arrière</button>
        </div>
      </Card>
    );
  }

  if (step === "confirm") {
    return (
      <Card>
        <p className={titleClass}>Supprimer définitivement ?</p>
        <p className={textClass}>« {name} » disparaît de Guardiens. {people}</p>
        <div className="pt-4">
          <Button type="button" variant="outline" disabled={busy || !candidates} onClick={() => void run("supprimer")} className="h-auto min-h-12 w-full whitespace-normal rounded-full border-destructive text-[16px] font-semibold text-destructive-text">{busy ? "Un instant…" : "Oui, supprimer"}</Button>
        </div>
        {error}
        <div className="mt-3 flex justify-center">
          <button type="button" disabled={busy} onClick={() => { setFailed(false); setStep("ask"); }} className={linkClass}>Revenir en arrière</button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      {sits.length > 1 ? (
        <fieldset disabled={busy}>
          <legend className={titleClass}>Quelle annonce ?</legend>
          <div className="mt-3 flex flex-col gap-2.5">
            {sits.map((s) => <Choice key={s.id} name="alma-annonce" checked={s.id === sit!.id} onChange={() => { setFailed(false); setSit(s); }} label={s.title?.trim() || "Sans titre"} detail={formatDateRangeFr(s.start_date, s.end_date)} />)}
          </div>
        </fieldset>
      ) : (
        <>
          <p className={titleClass}>{name}</p>
          {dates && <p className={textClass}>{dates.charAt(0).toUpperCase() + dates.slice(1)}</p>}
        </>
      )}
      {people && (
        <>
          <p className={textClass}>{people}</p>
          <button type="button" onClick={() => onFollow(`/sits/${sit!.id}#candidatures`)} className={linkClass}>Relire les candidatures</button>
        </>
      )}
      <Main busy={busy} disabled={!candidates} onClick={() => start("brouillon")}>La mettre en brouillon</Main>
      {error}
      <div className="mt-3 flex flex-col items-center">
        <button type="button" disabled={busy || !candidates} onClick={() => start("supprimer")} className={linkClass}>La supprimer définitivement</button>
        <button type="button" disabled={busy} onClick={() => { trackGesture("later", "annonce"); setStep("kept"); }} className={linkClass}>Garder mon annonce</button>
      </div>
    </Card>
  );
}

/* ----------------------------- Invitation ----------------------------- */

function InvitationGesture({ userId, path, onFollow, onReady, children }: GestureProps) {
  const sitId = sitIdOfPath(path);
  const [step, setStep] = useState<"loading" | "ask" | "sent" | "answered" | "later" | "link">("loading");
  const [items, setItems] = useState<OpenInvitation[]>([]);
  const [item, setItem] = useState<OpenInvitation | null>(null);
  const [note, setNote] = useState("");
  const [conversation, setConversation] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  useShown("invitation", step === "ask", onReady);

  const pick = (i: OpenInvitation) => { setItem(i); setNote(defaultDeclineMessage(i.ownerName)); setFailed(null); };

  useEffect(() => {
    if (!sitId) { setStep("link"); return; }
    let cancel = false;
    loadOpenInvitations(userId, sitId, todayIso()).catch(() => ({ kind: "link" as const })).then((s) => {
      if (cancel) return;
      if (s.kind !== "open") { setStep(s.kind); return; }
      setItems(s.items);
      pick(s.items[0]);
      setStep("ask");
    });
    return () => { cancel = true; };
  }, [userId, sitId]);

  if (step === "loading") return null;
  if (step === "answered") return <Done title="Réponse envoyée" text="Elle est dans votre messagerie."><button type="button" onClick={() => onFollow("/messages")} className={linkClass}>Ouvrir ma messagerie</button></Done>;
  if (step === "link" || !item) return <>{children}</>;

  const owner = item.ownerName || "le propriétaire";
  const where = (i: OpenInvitation) => [i.city ? `Garde à ${i.city}` : "Garde", formatDateRangeFr(i.start, i.end)].filter(Boolean).join(", ");

  const send = async () => {
    if (busy || !note.trim()) return;
    setBusy(true);
    setFailed(null);
    try {
      const res = await respondSitInvitation(item.id, note);
      const edited = note.trim() !== defaultDeclineMessage(item.ownerName);
      void trackEvent("sit_invitation_declined", { source: "alma_conversation", metadata: { sit_id: item.sitId, invitation_id: item.id, edited } });
      trackGesture("done", "invitation", { edited });
      setConversation(res.conversation_id);
      setStep("sent");
      refreshPage();
    } catch (e) {
      setFailed(invitationErrorMessage(e));
      void trackEvent("sit_invitation_decline_failed", { source: "alma_conversation", metadata: { sit_id: item.sitId, invitation_id: item.id, reason: invitationFailureReason(e) } });
    } finally {
      setBusy(false);
    }
  };

  if (step === "sent") {
    return (
      <Done title="Réponse envoyée" text={`${owner.charAt(0).toUpperCase()}${owner.slice(1)} la lit dans votre conversation.`}>
        {conversation && <button type="button" onClick={() => onFollow(`/messages?c=${conversation}`)} className={linkClass}>Voir la conversation</button>}
      </Done>
    );
  }
  if (step === "later") return <Later text="Entendu. L'invitation reste ouverte, votre mot aussi." resume="Revenir à ma réponse" onResume={() => setStep("ask")} />;

  return (
    <Card>
      <p className={titleClass}>Répondre à {owner}</p>
      {items.length > 1 ? (
        <fieldset disabled={busy} className="mt-3">
          <legend className="sr-only">Quelle invitation ?</legend>
          <div className="flex flex-col gap-2.5">
            {items.map((i) => <Choice key={i.id} name="alma-invitation" checked={i.id === item.id} onChange={() => pick(i)} label={i.ownerName || "Le propriétaire"} detail={where(i)} />)}
          </div>
        </fieldset>
      ) : <p className={textClass}>{where(item)}</p>}
      <Textarea aria-label={`Votre mot pour ${owner}`} rows={5} value={note} disabled={busy} onChange={(e) => setNote(e.target.value.slice(0, 1000))} className="mt-3 text-[16px]" />
      <Main busy={busy} disabled={!note.trim()} onClick={() => void send()}>Envoyer à {owner}</Main>
      {failed && <Failure>{failed}</Failure>}
      <div className="mt-3 flex flex-col items-center">
        <button type="button" disabled={busy} onClick={() => onFollow(`/sits/${item.sitId}`)} className={linkClass}>Ces dates me vont, voir la garde</button>
        <button type="button" disabled={busy} onClick={() => { trackGesture("later", "invitation"); setStep("later"); }} className={linkClass}>Répondre plus tard</button>
      </div>
    </Card>
  );
}

/* ------------------------------ Aiguillage ------------------------------ */

type RouterProps = Omit<GestureProps, "userId"> & { kind: AlmaGestureKind | null };

function KnownGesture({ kind, path, onFollow, onReady, children }: RouterProps) {
  const { user } = useAuth();
  if (!user?.id) return <>{children}</>;
  if (kind === "disponible") return <AlmaAvailabilityGesture onReady={onReady} />;
  const Gesture = kind === "alertes" ? AlertGesture : kind === "annonce" ? SitGesture : InvitationGesture;
  return <Gesture userId={user.id} path={path} onFollow={onFollow} onReady={onReady}>{children}</Gesture>;
}

/** Sans geste connu, le bouton d'origine, tel quel. */
export default function AlmaGesture(props: RouterProps) {
  return props.kind ? <KnownGesture {...props} /> : <>{props.children}</>;
}
