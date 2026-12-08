import { useState } from "react";
import { AlertTriangle, AlertOctagon, Mail, ExternalLink, PenLine } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IgnoreSignalsButton } from "./IgnoreSignalsButton";
import { supabase } from "@/integrations/supabase/client";
import { manualDraftReminderMessage } from "@/lib/admin/draftReminderConversion";
import { draftResumeLink, RESUME_LINK_LABEL, staleDraftState } from "@/lib/admin/staleDraftState";
import { memberMessageDrafts } from "@/lib/admin/memberMessageDrafts";
import { WriteToMemberDialog, type WriteToMemberTarget } from "@/pages/admin/_components/users/WriteToMemberDialog";
import { draftReminderHistoryFilter, type DraftReminderLog } from "../../../../supabase/functions/_shared/draft-reminder-policy";

/**
 * Lot DRAFT3 (08/12/2026) : avant tout clic, la carte lit les relances déjà
 * parties et la dernière visite du propriétaire (staleDraftState). « Relancer »
 * ne s'affiche que lorsqu'une relance peut partir ; sinon « Écrire à {prénom} »
 * ouvre un message personnel prêt (draft_waiting, lien « Reprendre mon
 * annonce »), et l'envoi ferme le signal. Le motif d'un refus reste écrit sur
 * la carte après le clic.
 */
function useDraftReminderFacts(sitId: string, ownerId?: string) {
  return useQuery({
    queryKey: ["admin_dashboard_snapshot", "stale-draft-facts", sitId],
    staleTime: 60_000,
    queryFn: async () => {
      const [logs, owner] = await Promise.all([
        supabase.from("email_send_log").select("status, created_at, metadata")
          .eq("template_name", "sit-draft-reminder").or(draftReminderHistoryFilter(sitId)),
        ownerId
          ? supabase.from("profiles").select("last_seen_at").eq("id", ownerId).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);
      if (logs.error) throw logs.error;
      if (owner.error) throw owner.error;
      return {
        logs: (logs.data ?? []) as DraftReminderLog[],
        lastSeen: ((owner.data as { last_seen_at?: string | null } | null)?.last_seen_at) ?? null,
      };
    },
  });
}

export interface StaleDraftSignal {
  id: string;
  signal_type: string;
  severity: "critical" | "warning" | "info";
  entity_type: string;
  entity_id: string;
  detected_at: string;
  metadata: {
    sit_title?: string | null;
    city?: string | null;
    start_date?: string | null;
    owner_id?: string;
    owner_first_name?: string | null;
    owner_email?: string;
    days_since_created?: number;
    days_until_start?: number | null;
  };
}

interface Props {
  signal: StaleDraftSignal;
}

export const StaleDraftCard = ({ signal }: Props) => {
  const qc = useQueryClient();
  const [sending, setSending] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [writeTarget, setWriteTarget] = useState<WriteToMemberTarget | null>(null);
  const facts = useDraftReminderFacts(signal.entity_id, signal.metadata?.owner_id);

  const m = signal.metadata ?? {};
  const isCritical = signal.severity === "critical";
  const Icon = isCritical ? AlertOctagon : AlertTriangle;
  const days = m.days_since_created ?? 0;
  const ownerEmail = m.owner_email ?? "";
  const sitId = signal.entity_id;
  const startLabel = m.start_date
    ? new Date(`${m.start_date}T00:00:00`).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "dates non renseignées";

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin_dashboard_snapshot"] });

  const handleSendReminder = async () => {
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("nudge-stale-draft", {
        body: { mode: "manual", sit_id: sitId, signal_id: signal.id },
      });
      if (error) throw error;
      const payload = data as { sent?: boolean; outcome?: string; error?: string | null; stage?: number };
      const message = manualDraftReminderMessage(payload);
      if (payload?.sent) toast.success(message);
      else {
        toast.error(message);
        setRefusal(message);
      }
      invalidate();
    } catch (e) {
      const message = `Impossible d'envoyer la relance : ${(e as Error).message}`;
      toast.error(message);
      setRefusal(message);
    } finally {
      setSending(false);
    }
  };


  const state = facts.data
    ? staleDraftState({ logs: facts.data.logs, lastSeen: facts.data.lastSeen, startDate: m.start_date ?? null, ownerName: m.owner_first_name })
    : null;
  const firstName = (m.owner_first_name || "").trim();
  const writeLabel = firstName ? `Écrire à ${firstName}` : "Écrire au propriétaire";
  const startsWhen = m.days_until_start != null && m.days_until_start >= 0
    ? (m.days_until_start === 0 ? "aujourd'hui" : m.days_until_start === 1 ? "demain" : `dans ${m.days_until_start} jours`)
    : null;
  const openWrite = () => {
    if (!m.owner_id) return;
    setWriteTarget({
      userId: m.owner_id,
      userName: firstName || "le propriétaire",
      drafts: memberMessageDrafts("draft_waiting", { name: firstName || null, city: m.city ?? null, startsWhen }),
      context: { lines: state?.lines ?? [] },
      signalIds: [signal.id],
      link: { linkLabel: RESUME_LINK_LABEL, linkUrl: draftResumeLink(sitId) },
    });
  };
  const handleWritten = () => {
    invalidate();
  };
  const showRelaunch = !state || state.gesture === "relaunch";

  const tone = isCritical
    ? "border-destructive/30 bg-destructive/5"
    : "border-warning/30 bg-warning/5";
  const iconTone = isCritical
    ? "bg-destructive/15 text-destructive"
    : "bg-warning/15 text-warning-foreground";



  return (
    <Card className={tone}>
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start gap-3">
          <div className={`rounded-full p-2 shrink-0 ${iconTone}`}>
            <Icon className="h-4 w-4" aria-hidden />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                Annonce en brouillon
              </h3>
            </div>
            <div className="text-sm text-foreground">
              «&nbsp;{m.sit_title || "Annonce sans titre"}&nbsp;»
              {m.city ? ` à ${m.city}` : ""}, début le {startLabel}.
            </div>
            <p className="text-xs text-muted-foreground">
              Propriétaire : {m.owner_first_name || "propriétaire"} ({ownerEmail || "email inconnu"}) · brouillon depuis {days} jour{days > 1 ? "s" : ""}
            </p>
            {state && state.lines.length > 0 && (
              <ul className="space-y-0.5 text-xs text-foreground" data-testid="stale-draft-facts">
                {state.lines.map((line) => <li key={line}>{line}</li>)}
              </ul>
            )}
            {facts.isError && (
              <p className="text-xs text-muted-foreground">Historique des relances illisible pour le moment.</p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {showRelaunch && (
                <Button size="sm" onClick={handleSendReminder} disabled={sending || !ownerEmail || facts.isLoading} data-testid="stale-draft-relaunch">
                  <Mail className="h-4 w-4 mr-2" />
                  {sending ? "Envoi…" : "Relancer"}
                </Button>
              )}
              {state?.gesture === "write" && m.owner_id && (
                <Button size="sm" onClick={openWrite} data-testid="stale-draft-write">
                  <PenLine className="h-4 w-4 mr-2" />
                  {writeLabel}
                </Button>
              )}
              <Button size="sm" variant="ghost" asChild>
                <a href={`/admin/listings?sit=${sitId}`}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Voir l'annonce
                </a>
              </Button>
              <IgnoreSignalsButton ids={[signal.id]} />
            </div>
            {refusal && (
              <p role="status" className="text-xs font-medium text-destructive" data-testid="stale-draft-refusal">{refusal}</p>
            )}
          </div>
        </div>
      </CardContent>
      <WriteToMemberDialog target={writeTarget} onClose={() => setWriteTarget(null)} onSent={handleWritten} />
    </Card>
  );
};
