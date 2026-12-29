import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronDown, Copy } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { EmptyState, ErrorState, LoadingState } from "@/components/admin/ui";
import {
  adminLabel, auditActionLabel, EMPTY_FIELD_VALUE, fieldValue,
  APPLICATION_STATUS_LABELS, MISSION_STATUS_LABELS, MISSION_RESPONSE_STATUS_LABELS,
  REPORT_STATUS_LABELS, ROLE_LABELS, SIT_STATUS_LABELS, VERIFICATION_STATUS_LABELS,
} from "@/lib/admin/labels";
import { normalizeMemberCard, sumCounts, type CountByStatus, type MemberCard } from "@/lib/admin/memberCard";
import { journeySteps, nextStep, ROLE_WORDS, seenLabel, templateWords, whenLabel, type MemberAction, type MemberFacts } from "@/lib/admin/memberJourney";
import { fetchMemberJourney } from "@/lib/admin/memberJourneyData";
import { reportAdminReadError } from "@/lib/admin/readError";
import { properName } from "@/lib/admin/gestures";
import { cleanEnvies, ENVIE_TITLE } from "../../../../../supabase/functions/_shared/envies.ts";
import { MemberActionsMenu, type MemberActionsHandlers } from "./MemberActionsMenu";

const ACCOUNT_STATUS: Record<string, string> = {
  active: "Actif", suspended: "Suspendu", deleted: "Supprimé", deletion_pending: "Suppression en cours",
};
const TEAM_STATUS: Record<string, string> = { success: "Envoyé", sent: "Envoyé", failed: "Échoué" };

const fmtDate = (d: string | null | undefined) => (d ? format(new Date(d), "d MMMM yyyy", { locale: fr }) : EMPTY_FIELD_VALUE);
const fmtShort = (d: string | null | undefined) => (d ? format(new Date(d), "d MMM yyyy", { locale: fr }) : EMPTY_FIELD_VALUE);

export async function fetchMemberCard(userId: string): Promise<MemberCard> {
  const { data, error } = await (supabase.rpc as any)("admin_get_member_card", { p_user_id: userId });
  if (error) throw error;
  return normalizeMemberCard(data);
}

const Section = ({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) => (
  <Collapsible defaultOpen={defaultOpen} className="rounded-xl border border-border bg-card">
    <CollapsibleTrigger className="group flex w-full items-center justify-between px-4 py-3 text-left">
      <h3 className="font-heading text-base font-semibold text-foreground">{title}</h3>
      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden />
    </CollapsibleTrigger>
    <CollapsibleContent className="space-y-3 px-4 pb-4 text-sm">{children}</CollapsibleContent>
  </Collapsible>
);

const Counts = ({ counts, dict, empty }: { counts: CountByStatus; dict: Record<string, string>; empty: string }) => {
  const entries = Object.entries(counts).filter(([, n]) => Number(n) > 0);
  if (entries.length === 0) return <EmptyState className="py-4">{empty}</EmptyState>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([k, n]) => (
        <Badge key={k} variant="secondary" className="font-normal">{adminLabel(k, dict)} : {n}</Badge>
      ))}
    </div>
  );
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <span className="text-muted-foreground">{label}</span>
    <span className="text-right text-foreground">{children}</span>
  </div>
);

interface Props {
  userId: string | null;
  onClose: () => void;
  handlers: MemberActionsHandlers;
  /** Même écriture que NoteUserDialog (handleSaveNote). */
  onSaveNote: (userId: string, note: string) => Promise<boolean>;
  /** Lot UTI1 : le prochain pas, même geste que dans « À aider ». */
  onAction?: (f: MemberFacts, a: MemberAction) => void;
  onOpenMember?: (id: string) => void;
}

export const MemberCardSheet = ({ userId, onClose, handlers, onSaveNote, onAction, onOpenMember }: Props) => {
  const q = useQuery({
    queryKey: ["admin-member-card", userId],
    enabled: !!userId,
    queryFn: () => fetchMemberCard(userId as string),
    retry: false,
  });
  // À part de la fiche : en échec, la fiche s'affiche quand même, sans son prochain pas.
  const jq = useQuery({
    queryKey: ["admin-member-journey", userId],
    enabled: !!userId,
    retry: false,
    queryFn: async () => {
      try { return await fetchMemberJourney(userId as string); } catch (error) { reportAdminReadError("Fiche membre : parcours", error); throw error; }
    },
  });
  // Lot ENV1 : sa réponse à la lettre du troisième jour. En échec, la fiche s'affiche sans elle.
  const eq = useQuery({
    queryKey: ["admin-member-envies", userId],
    enabled: !!userId,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from("member_envies").select("envies, word, answered_at").eq("user_id", userId as string).maybeSingle();
      if (error) { reportAdminReadError("Fiche membre : envies", error); throw error; }
      return data;
    },
  });
  const envies = cleanEnvies(eq.data?.envies);
  const journey = jq.data ?? null;
  const step = journey ? nextStep(journey) : null;
  const card = q.data;
  const id = card?.identity;
  const name = id ? `${id.first_name ?? ""} ${id.last_name ?? ""}`.trim() || id.email || "Membre" : "Membre";

  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  useEffect(() => { setNote(card?.moderation.admin_notes ?? ""); setNoteSaved(false); }, [card?.moderation.admin_notes, userId]);

  const saveNote = async () => {
    if (!userId) return;
    setSavingNote(true);
    const ok = await onSaveNote(userId, note);
    setSavingNote(false);
    if (ok) { setNoteSaved(true); q.refetch(); }
  };

  const copyEmail = async () => {
    if (!id?.email) return;
    try { await navigator.clipboard.writeText(id.email); toast.success("Email copié"); } catch { toast.error("Copie impossible"); }
  };

  const publicUrl = id ? `/gardiens/${id.id}${id.role === "owner" ? "?tab=proprio" : ""}` : "#";

  return (
    <Sheet open={!!userId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:w-[560px] sm:max-w-[560px] overflow-y-auto font-body p-0">
        <div className="space-y-4 p-5 sm:p-6">
          {q.isLoading ? (
            <>
              <SheetHeader><SheetTitle className="font-heading">Fiche membre</SheetTitle><SheetDescription className="sr-only">Chargement</SheetDescription></SheetHeader>
              <LoadingState label="Chargement de la fiche" />
            </>
          ) : q.isError ? (
            <>
              <SheetHeader><SheetTitle className="font-heading">Fiche membre</SheetTitle><SheetDescription className="sr-only">Erreur</SheetDescription></SheetHeader>
              <ErrorState detail="La fiche n'a pas pu être lue." onRetry={() => q.refetch()} />
            </>
          ) : !card || !id ? (
            <>
              <SheetHeader><SheetTitle className="font-heading">Fiche membre</SheetTitle><SheetDescription className="sr-only">Introuvable</SheetDescription></SheetHeader>
              <EmptyState>Ce compte n'existe plus ou n'a jamais existé.</EmptyState>
            </>
          ) : (
            <>
              <SheetHeader className="space-y-3 text-left">
                <div className="flex items-start gap-4 pr-6">
                  <Avatar className="h-16 w-16 border border-border">
                    <AvatarImage src={id.avatar_url || undefined} alt="" />
                    <AvatarFallback className="font-heading text-lg">{(id.first_name?.[0] || "").toUpperCase()}{(id.last_name?.[0] || "").toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <SheetTitle className="font-heading text-2xl leading-tight text-foreground">{name}</SheetTitle>
                    <SheetDescription className="sr-only">Fiche admin du membre</SheetDescription>
                    <p className="text-base text-foreground">{[ROLE_WORDS[id.role ?? ""] ?? adminLabel(id.role, ROLE_LABELS), id.city ? properName(id.city) : "commune à renseigner"].join(", ")}</p>
                    <p className="text-base text-muted-foreground">{id.last_seen_at ? `Dernière visite : ${seenLabel(id.last_seen_at).toLowerCase()}` : "Première visite à venir"}{id.created_at ? `, inscription ${whenLabel(id.created_at)}` : ""}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {id.account_status !== "active" && <Badge variant={id.account_status === "suspended" ? "destructive" : "secondary"}>{ACCOUNT_STATUS[id.account_status] ?? adminLabel(id.account_status)}</Badge>}
                      {id.email_confirmed === false && <Badge variant="secondary">Email à confirmer</Badge>}
                      {id.identity_verified && <Badge variant="outline">Identité vérifiée</Badge>}
                      {id.is_manual_super && <Badge variant="secondary">Super gardien</Badge>}
                      {id.is_founder && <Badge variant="secondary">Fondateur</Badge>}
                    </div>
                  </div>
                </div>
              </SheetHeader>

              {journey && step && (
                <section className="rounded-2xl bg-primary/10 p-5" data-testid="member-next-step">
                  <p className="text-sm font-semibold text-primary">Le prochain pas</p>
                  <h3 className="mt-1 font-heading text-xl font-bold text-foreground">{step.title}</h3>
                  <p className="mt-1.5 text-base text-foreground">{step.detail}</p>
                  {step.action && onAction && (
                    <Button className="mt-4 min-h-12 w-full rounded-full text-base" onClick={() => onAction(journey, step.action as MemberAction)}>{step.action.label}</Button>
                  )}
                </section>
              )}

              {journey?.twin && (
                <p className="rounded-xl border border-border px-4 py-3 text-sm text-foreground" data-testid="member-twin">
                  Sans doute la même personne : {journey.twin.email}.{" "}
                  <button type="button" className="min-h-11 font-semibold text-primary underline underline-offset-4" onClick={() => onOpenMember?.(journey.twin!.id)}>Ouvrir ce compte</button>
                </p>
              )}

              {journey && (
                <section>
                  <h3 className="mb-3 text-base font-semibold text-foreground">Son parcours</h3>
                  <ul className="space-y-3">
                    {journeySteps(journey).map((x) => (
                      <li key={x.label} className="flex items-start gap-3">
                        <span aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 rounded-full ${x.done ? "bg-primary" : "border-2 border-secondary bg-card"}`} />
                        <span className="text-base leading-snug text-foreground">{x.label}<span className="sr-only">{x.done ? " (fait)" : " (à faire)"}</span><span className="block text-sm text-muted-foreground">{x.detail}</span></span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {journey && journey.emails.length > 0 && (
                <section>
                  <h3 className="mb-2 text-base font-semibold text-foreground">Ses derniers emails</h3>
                  <ul className="space-y-1 text-sm text-foreground">
                    {journey.emails.map((e, i) => (
                      <li key={i}>{fmtShort(e.at)}, {templateWords(e.template).toLowerCase()}{e.clicked ? ", lien suivi" : e.opened ? ", lu" : ""}</li>
                    ))}
                  </ul>
                </section>
              )}

              {(id.has_identity_documents || id.identity_verification_status !== "not_submitted") && (
              <Section title="Vérification">
                <Row label="Statut">{adminLabel(id.identity_verification_status, VERIFICATION_STATUS_LABELS)}</Row>
                <Row label="Validée le">{fmtDate(id.identity_verified_at)}</Row>
                <Row label="Dernier dépôt ou décision">{fmtDate(id.identity_last_log_at)}</Row>
                {id.has_identity_documents ? (
                  <Link to="/admin/verifications" className="text-sm text-primary underline-offset-4 hover:underline">Voir les pièces dans la file Vérifications</Link>
                ) : (
                  <p className="text-muted-foreground">Aucune pièce déposée pour l'instant.</p>
                )}
              </Section>
              )}

              {sumCounts(card.owner.sits_by_status) + card.owner.recent_sits.length > 0 && (
              <Section title="Propriétaire">
                <Counts counts={card.owner.sits_by_status} dict={SIT_STATUS_LABELS} empty="Aucune annonce publiée par ce membre." />
                {card.owner.recent_sits.length > 0 && (
                  <ul className="divide-y divide-border">
                    {card.owner.recent_sits.map((s) => (
                      <li key={s.id} className="py-2">
                        <Link to={`/admin/listings?sit=${s.id}`} className="font-medium text-foreground hover:text-primary">{fieldValue(s.title)}</Link>
                        <p className="text-xs text-muted-foreground">{fmtShort(s.start_date)} au {fmtShort(s.end_date)} · {adminLabel(s.status, SIT_STATUS_LABELS)} · {s.applications_count} candidature{s.applications_count > 1 ? "s" : ""}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
              )}

              {sumCounts(card.sitter.applications_by_status) + card.sitter.completed_sits > 0 && (
              <Section title="Gardien">
                <Row label="Gardes réalisées">{card.sitter.completed_sits}</Row>
                <Row label="Disponibilité">{card.sitter.is_available == null ? EMPTY_FIELD_VALUE : card.sitter.is_available ? "Disponible" : "Indisponible"}</Row>
                <Counts counts={card.sitter.applications_by_status} dict={APPLICATION_STATUS_LABELS} empty="Aucune candidature envoyée par ce membre." />
                {card.sitter.recent_applications.length > 0 && (
                  <ul className="divide-y divide-border">
                    {card.sitter.recent_applications.map((a) => (
                      <li key={a.id} className="py-2">
                        <Link to={`/admin/listings?sit=${a.sit_id}`} className="font-medium text-foreground hover:text-primary">{fieldValue(a.sit_title)}</Link>
                        <p className="text-xs text-muted-foreground">{adminLabel(a.status, APPLICATION_STATUS_LABELS)} · {fmtShort(a.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
              )}

              {envies.length > 0 && (
              <Section title="Ses envies">
                <p>{envies.map((e) => ENVIE_TITLE[e]).join(", ")}</p>
                {eq.data?.word && <p className="break-words text-muted-foreground">« {eq.data.word} »</p>}
                <p className="text-xs text-muted-foreground">Réponse à la lettre du troisième jour, le {fmtDate(eq.data?.answered_at)}</p>
              </Section>
              )}

              {sumCounts(card.mutual_aid.missions_by_status) + sumCounts(card.mutual_aid.responses_by_status) > 0 && (
              <Section title="Entraide">
                <p className="text-xs text-muted-foreground">Demandes publiées</p>
                <Counts counts={card.mutual_aid.missions_by_status} dict={MISSION_STATUS_LABELS} empty="Aucune demande d'entraide publiée." />
                <p className="text-xs text-muted-foreground">Réponses envoyées</p>
                <Counts counts={card.mutual_aid.responses_by_status} dict={MISSION_RESPONSE_STATUS_LABELS} empty="Aucune réponse envoyée." />
              </Section>
              )}

              {card.reviews.received_count + card.reviews.given_count + card.reviews.hidden_count > 0 && (
              <Section title="Avis">
                {card.reviews.received_count + card.reviews.given_count + card.reviews.hidden_count === 0 ? (
                  <EmptyState className="py-4">Aucun avis reçu ni donné pour l'instant.</EmptyState>
                ) : (
                  <>
                    <Row label="Reçus">{card.reviews.received_count}{card.reviews.received_avg != null ? `, moyenne ${card.reviews.received_avg.toLocaleString("fr-FR")} sur 5` : ""}</Row>
                    <Row label="Donnés">{card.reviews.given_count}</Row>
                    <Row label="Masqués">{card.reviews.hidden_count}</Row>
                  </>
                )}
              </Section>
              )}

              {sumCounts(card.reports.targeting_by_status) + card.reports.made_count > 0 && (
              <Section title="Signalements">
                {sumCounts(card.reports.targeting_by_status) + card.reports.made_count === 0 ? (
                  <EmptyState className="py-4">Aucun signalement lié à ce membre.</EmptyState>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">Visant ce membre</p>
                    <Counts counts={card.reports.targeting_by_status} dict={REPORT_STATUS_LABELS} empty="Aucun signalement visant ce membre." />
                    <Row label="Faits par ce membre">{card.reports.made_count}</Row>
                    <Link to="/admin/reports" className="text-sm text-primary underline-offset-4 hover:underline">Ouvrir les signalements</Link>
                  </>
                )}
              </Section>
              )}

              {card.messaging.conversations_count > 0 && (
              <Section title="Messagerie">
                {card.messaging.conversations_count === 0 ? (
                  <EmptyState className="py-4">Aucune conversation pour l'instant.</EmptyState>
                ) : (
                  <>
                    <Row label="Conversations">{card.messaging.conversations_count}</Row>
                    <Row label="Dernière activité">{fmtDate(card.messaging.last_activity_at)}</Row>
                    {card.messaging.last_conversation_id && (
                      <Link to={`/admin/messages?conversation=${card.messaging.last_conversation_id}`} className="text-sm text-primary underline-offset-4 hover:underline">Ouvrir la dernière conversation</Link>
                    )}
                  </>
                )}
              </Section>
              )}

              {card.team_messages.length > 0 && (
              <Section title="Messages de l'équipe">
                {card.team_messages.length === 0 ? (
                  <EmptyState className="py-4">Aucun message de l'équipe pour l'instant.</EmptyState>
                ) : (
                  <ul className="divide-y divide-border">
                    {card.team_messages.map((m) => (
                      <li key={m.id} className="space-y-1 py-2">
                        <p className="text-xs text-muted-foreground">{fmtShort(m.sent_at)} · {TEAM_STATUS[m.status ?? ""] ?? adminLabel(m.status)}</p>
                        <p className="text-foreground">{m.excerpt || EMPTY_FIELD_VALUE}</p>
                        {m.error_message && <p className="text-xs text-destructive">{m.error_message}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
              )}

              <Section title="Note interne">
                {card.moderation.suspension_reason && (
                  <Row label="Motif de suspension">{card.moderation.suspension_reason}</Row>
                )}
                <Textarea aria-label="Note interne" placeholder="Note visible uniquement par les admins" value={note} rows={4}
                  onChange={(e) => { setNote(e.target.value); setNoteSaved(false); }} />
                <div className="flex items-center justify-end gap-3">
                  {noteSaved && <span role="status" className="text-sm text-success">Note enregistrée</span>}
                  <Button size="sm" onClick={saveNote} disabled={savingNote}>{savingNote ? "Enregistrement…" : "Enregistrer la note"}</Button>
                </div>
              </Section>

              {card.history.length > 0 && (
              <Section title="Historique">
                {card.history.length === 0 ? (
                  <EmptyState className="py-4">Aucune action d'équipe sur ce compte.</EmptyState>
                ) : (
                  <ul className="divide-y divide-border">
                    {card.history.map((h) => (
                      <li key={h.id} className="py-2">
                        <p className="font-medium text-foreground">{auditActionLabel(h.action)}</p>
                        <p className="text-xs text-muted-foreground">{fmtShort(h.created_at)} · {h.admin_name ?? "Équipe"}{h.note ? ` · ${h.note}` : ""}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
              )}

              <div className="space-y-3 border-t border-border pt-4">
                <p className="break-all text-sm text-foreground">{fieldValue(id.email)}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" className="min-h-11 rounded-full" asChild><a href={publicUrl} target="_blank" rel="noopener noreferrer">Voir son profil</a></Button>
                  {id.email && (
                    <Button variant="outline" className="min-h-11 rounded-full" onClick={copyEmail}>
                      <Copy className="mr-2 h-4 w-4" aria-hidden /> Copier l'email
                    </Button>
                  )}
                  <MemberActionsMenu
                    large
                    target={{ id: id.id, name, account_status: id.account_status, identity_verified: id.identity_verified, is_manual_super: id.is_manual_super, email_confirmed: id.email_confirmed, has_identity_documents: id.has_identity_documents }}
                    handlers={handlers}
                  />
                </div>
                <p className="text-sm text-muted-foreground">Actions : rôle, lieu, vérification, suspension, suppression.</p>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
