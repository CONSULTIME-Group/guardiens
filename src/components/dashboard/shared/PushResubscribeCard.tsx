import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  canOfferPush, clearPushOptOut, enablePush, getPushConfig, getPushState, postponePushOffer, repairPushDevice,
  PUSH_REPAIR_SESSION_KEY, type PushConfig, type PushPreferences, type PushRepair,
} from "@/lib/web-push";
import { trackEvent } from "@/lib/analytics";
import { useCardTurn } from "./HomeCards";

export const RESUBSCRIBE_SESSION_KEY = "guardiens_push_resubscribe_shown";
export const OFFER_SESSION_KEY = "guardiens_push_offer_shown";

type Mode = "resubscribe" | "offer";

/**
 * Une seule carte notifications sur le tableau de bord, jamais deux :
 * - resubscribe (lot 0) : abonnement arrêté, autorisation retirée ;
 * - offer : membre sur appareil compatible (lot NOTIF1 : gardiens compris), autorisation jamais
 *   demandée, aucun abonnement, aucune désactivation ni report en cours.
 * La configuration est lue d'avance : au clic, la demande d'autorisation
 * est le premier appel, dans le geste du membre.
 */
export default function PushResubscribeCard({ role }: { role?: string | null }) {
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode | null>(null);
  const [prefs, setPrefs] = useState<PushPreferences | null>(null);
  const [config, setConfig] = useState<PushConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  /** Contrôle de l'abonnement terminé : la carte sait si elle a quelque chose à dire. */
  const [checked, setChecked] = useState(false);
  const shown = useRef<Mode | null>(null);
  // Membre affiché : tout résultat arrivé pour un autre compte est ignoré.
  const owner = useRef<string | null>(null);
  owner.current = user?.id ?? null;

  useEffect(() => {
    // Changement de compte, de rôle ou déconnexion : aucune carte héritée.
    setMode(null); setPrefs(null); setConfig(null); setDone(false); setMessage(""); setBusy(false); setChecked(false);
    shown.current = null;
    if (!user?.id) return;
    const userId = user.id;
    let current = true;
    const alive = () => current && owner.current === userId;
    const flag = (key: string) => {
      try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch { /* rien */ }
      return true;
    };
    const preload = () => getPushConfig(userId).then((c) => { if (alive()) setConfig(c); }).catch(() => { if (alive()) setConfig({ enabled: false }); });
    // Lot N1 : réparation silencieuse une fois par session, et à chaque nouvelle
    // adresse signalée par le worker (pushsubscriptionchange).
    const check = (fromWorker = false) => {
      const run: Promise<PushRepair> = fromWorker || flag(PUSH_REPAIR_SESSION_KEY)
        ? repairPushDevice(userId)
        : Promise.resolve({ kind: "none" });
      return run.catch((): PushRepair => ({ kind: "failed" })).then((s) => {
      if (!alive()) return;
      if (s.kind === "repaired" || s.kind === "failed") {
        void trackEvent("push_renewed_silently", { source: fromWorker ? "worker" : "dashboard", metadata: { ok: s.kind === "repaired" } });
        return;
      }
      if (s.kind === "ok") return;
      if (s.kind === "needs_gesture") {
        try { if (sessionStorage.getItem(RESUBSCRIBE_SESSION_KEY)) return; } catch { /* rien */ }
        setPrefs(s.prefs);
        setMode("resubscribe");
        void preload();
        return;
      }
      // Lot NOTIF1 : proposé aussi aux gardiens, avec les annonces proches
      // (annoncées dans le texte, trois au plus par jour, réglables ensuite).
      if (canOfferPush(userId)) {
        try { if (sessionStorage.getItem(OFFER_SESSION_KEY)) return; } catch { /* rien */ }
        setPrefs({ messages: true, applications: true, nearbySits: role !== "owner" });
        setMode("offer");
        void preload();
      }
      });
    };
    void check().finally(() => { if (alive()) setChecked(true); });
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "GUARDIENS_PUSH_RENEW") { void check(true); }
    };
    const sw = typeof navigator !== "undefined" ? navigator.serviceWorker : undefined;
    sw?.addEventListener?.("message", onMessage);
    return () => { current = false; sw?.removeEventListener?.("message", onMessage); };
  }, [user?.id, role]);

  const wants = !!user && !!mode && !!prefs && !(mode === "offer" && config && !config.enabled);
  const myTurn = useCardTurn("notifications", wants ? true : checked ? false : null);
  // Vue et comptée seulement quand elle a la parole (lot RCT1).
  useEffect(() => {
    if (!myTurn || !mode || shown.current === mode) return;
    shown.current = mode;
    try { sessionStorage.setItem(mode === "offer" ? OFFER_SESSION_KEY : RESUBSCRIBE_SESSION_KEY, "1"); } catch { /* rien */ }
    void trackEvent(mode === "offer" ? "push_offer_shown" : "push_resubscribe_shown", { source: "dashboard" });
  }, [myTurn, mode]);

  if (!user || !mode || !prefs || !myTurn) return null;

  const activate = async () => {
    if (busy || !config || !user) return;
    const userId = user.id;
    const sameMember = () => owner.current === userId;
    setBusy(true);
    setMessage("");
    void trackEvent(mode === "offer" ? "push_offer_clicked" : "push_resubscribe_clicked", { source: "dashboard" });
    try {
      // Premier await : Notification.requestPermission, dans le geste.
      await enablePush(userId, config, prefs);
      if (!sameMember()) return;
      const state = await getPushState(userId);
      if (!sameMember()) return;
      if (!state.subscribed) throw new Error("push_not_confirmed");
      clearPushOptOut(userId);
      if (mode === "offer") {
        void trackEvent("push_enabled", { source: "dashboard", metadata: { messages: prefs.messages, applications: prefs.applications, nearby_sits: prefs.nearbySits === true } });
        setDone(true);
      } else {
        setMode(null);
      }
    } catch (error) {
      if (!sameMember()) return;
      const denied = error instanceof Error && error.message === "push_permission_denied";
      if (denied && mode === "offer") { setMode(null); return; }
      setMessage("L'activation n'a pas abouti. Vous pouvez réessayer depuis vos réglages de notifications.");
    } finally {
      if (sameMember()) setBusy(false);
    }
  };

  const later = () => {
    postponePushOffer(user.id);
    void trackEvent("push_offer_postponed", { source: "dashboard" });
    setMode(null);
  };

  if (done) {
    return (
      <div role="status" className="mx-4 mt-4 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground">
        <p>Notifications activées sur cet appareil.</p>
      </div>
    );
  }

  const offer = mode === "offer";
  return (
    <div role="status" className="mx-4 mt-4 rounded-lg border border-border bg-card p-4 text-sm text-card-foreground flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="flex-1">
        {!offer ? "Vos notifications se sont arrêtées sur cet appareil."
          : role === "owner" ? "Soyez prévenu dès qu'un gardien postule ou vous écrit, directement sur cet appareil."
          : "Soyez prévenu sur cet appareil quand on vous écrit, et des nouvelles annonces près de chez vous (trois au plus par jour)."}
      </p>
      <Button size="sm" variant={offer ? "default" : "outline"} onClick={activate} disabled={busy || !config}>
        {!offer ? "Les réactiver" : role === "owner" ? "Recevoir mes candidatures sur mon téléphone" : "Activer les notifications"}
      </Button>
      {offer && <Button size="sm" variant="ghost" onClick={later} disabled={busy}>Plus tard</Button>}
      {message && <p className="text-xs text-muted-foreground sm:basis-full">{message}</p>}
    </div>
  );
}
