/**
 * Lot ENT8 : faire connaître un besoin. Le partage d'abord (13 réponses sur 19
 * viennent de membres jamais prévenus, relevé du 22/12), puis l'email aux
 * seules personnes prêtes à aider qui n'ont pas encore reçu ce besoin.
 */
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { de, shareText } from "@/lib/admin/missionBoard";
import { shortDay } from "@/lib/admin/listingBoard";

export interface MakeKnownTarget {
  id: string;
  slug: string | null;
  title: string;
  author: string;
  city: string;
  dates: string;
  createdAt: string | null;
  notified: number;
  responses: number;
  helpersLeft: number;
  /** Motif du refus quand l'email est impossible (proximityBlockReason). */
  blocked: string | null;
}
interface Preview { count: number; subject: string; names: string[] }

export const missionShareUrl = (t: Pick<MakeKnownTarget, "id" | "slug">) =>
  `https://guardiens.fr/petites-missions/${t.slug || t.id}?utm_source=facebook&utm_medium=share&utm_campaign=admin_mission_share`;

const people = (n: number) => `${n} personne${n > 1 ? "s" : ""}`;

export const MakeKnownDialog = ({ target, onClose, onDone }: { target: MakeKnownTarget | null; onClose: () => void; onDone: (kind: "shared" | "broadcast_sent") => void }) => {
  const [text, setText] = useState("");
  const [opened, setOpened] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);
  // Verrou synchrone : un double clic ne déclenche qu'un seul envoi.
  const lock = useRef(false);

  useEffect(() => {
    if (!target) return;
    setText(shareText(target));
    setOpened(false);
    setPreview(null);
  }, [target]);

  const call = async (mode: "preview" | "send", expected?: number) => {
    const { data, error } = await supabase.functions.invoke("send-mass-email-proximity", {
      body: { mode, mission_id: target?.id, radius_km: 30, ...(expected !== undefined ? { expected_count: expected } : {}) },
    });
    if (!error && !(data as any)?.error) return data as any;
    let msg = (data as any)?.error || error?.message || "réponse illisible";
    try { msg = (await (error as any)?.context?.json())?.error ?? msg; } catch { /* message générique conservé */ }
    throw new Error(msg);
  };
  const guarded = async (run: () => Promise<void>, label: string) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { await run(); } catch (e: any) { toast.error(`${label} : ${e?.message ?? "erreur"}`); }
    lock.current = false;
    setBusy(false);
  };

  const copy = async () => {
    if (!target) return false;
    try { await navigator.clipboard.writeText(`${text.trim()}\n${missionShareUrl(target)}`); return true; } catch { return false; }
  };
  const share = async (open: boolean) => {
    if (!target) return;
    // La fenêtre s'ouvre dans le clic, avant la copie : un navigateur bloque l'inverse.
    if (open) window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(missionShareUrl(target))}`, "_blank", "noopener,noreferrer,width=600,height=600");
    setOpened(true);
    if (await copy()) toast.success("Texte et lien copiés, à coller dans votre publication.");
    else toast.error("Copie impossible : sélectionnez le texte à la main.");
  };

  const load = () => guarded(async () => {
    const d = await call("preview");
    setPreview({ count: Number(d.count) || 0, subject: d.subject ?? "", names: ((d.recipients as any[]) ?? []).map((r) => r.first_name).filter(Boolean) });
  }, "Aperçu impossible");
  const send = () => guarded(async () => {
    const d = await call("send", preview?.count);
    const trouble = (Number(d.errors) || 0) > 0 || d.needsReconciliation;
    if (trouble) toast.warning(`${d.sent} email(s) confirmé(s), ${d.errors} à vérifier avant tout nouvel envoi.`, { duration: Infinity });
    else toast.success(`Besoin envoyé à ${people(d.sent)}.`);
    if (d.sent > 0) onDone("broadcast_sent");
    onClose();
  }, "Envoi impossible");

  const t = target;
  return (
    <Dialog open={!!t} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Faire connaître le besoin {t?.author ? de(t.author) : ""}</DialogTitle>
          <DialogDescription>{t && [t.title, t.city, t.dates].filter(Boolean).join(" · ")}</DialogDescription>
        </DialogHeader>
        {t && (
          <>
            <p className="rounded-xl bg-muted px-4 py-3 text-[15px] text-foreground" data-testid="make-known-done">
              {t.createdAt ? `Publié le ${shortDay(t.createdAt)}. ` : ""}
              {t.notified > 0 ? `${people(t.notified)} déjà prévenue${t.notified > 1 ? "s" : ""} par email, ` : "Personne prévenue par email, "}
              {t.responses > 0 ? `${t.responses} réponse${t.responses > 1 ? "s" : ""}.` : "aucune réponse."}
            </p>
            <section className="space-y-3 rounded-2xl border border-primary bg-card p-4 sm:p-5">
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">Partager sur Facebook</h3>
                <p className="text-sm text-muted-foreground">Dans un groupe du coin. Le lien mène au besoin.</p>
              </div>
              <label htmlFor="mk-text" className="block text-sm font-semibold text-muted-foreground">Le texte, prêt à relire</label>
              <Textarea id="mk-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="text-[15px] leading-relaxed" />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" className="min-h-11 rounded-full" onClick={() => void share(false)}>Copier le texte et le lien</Button>
                <Button className="min-h-11 rounded-full" onClick={() => void share(true)} data-testid="make-known-share">Ouvrir Facebook</Button>
              </div>
              {opened && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <p className="text-sm text-muted-foreground">Une fois votre publication en ligne, le besoin passe en attente.</p>
                  <Button variant="outline" className="min-h-11 rounded-full" onClick={() => { onDone("shared"); onClose(); }} data-testid="make-known-shared">C'est partagé</Button>
                </div>
              )}
            </section>
            <section className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5" data-testid="make-known-email">
              <h3 className="font-heading text-lg font-bold text-foreground">Prévenir par email</h3>
              {t.blocked ? <p className="text-sm text-muted-foreground">{t.blocked}</p>
                : preview ? preview.count === 0 ? <p className="text-sm text-muted-foreground">Toutes les personnes prêtes à aider à 30 km ont reçu ce besoin.</p> : (
                  <>
                    <p className="text-sm text-foreground">Objet : {preview.subject}<br />Pour : {preview.names.slice(0, 8).join(", ") || people(preview.count)}{preview.names.length > 8 ? "…" : ""}</p>
                    <div className="flex justify-end"><Button className="min-h-11 rounded-full" disabled={busy} onClick={() => void send()} data-testid="make-known-send">{busy ? "Envoi en cours…" : `Envoyer à ${people(preview.count)}`}</Button></div>
                  </>
                ) : t.helpersLeft > 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">{people(t.helpersLeft)} prête{t.helpersLeft > 1 ? "s" : ""} à aider, à 30 km au plus, {t.helpersLeft > 1 ? "restent" : "reste"} à prévenir.</p>
                    <Button variant="outline" className="min-h-11 rounded-full" disabled={busy} onClick={() => void load()} data-testid="make-known-preview">{busy ? "Lecture…" : "Relire avant l'envoi"}</Button>
                  </div>
                ) : <p className="text-sm text-muted-foreground">Toutes les personnes prêtes à aider à 30 km ont reçu ce besoin.</p>}
            </section>
          </>
        )}
        <DialogFooter><Button variant="ghost" className="min-h-11 rounded-full" disabled={busy} onClick={onClose}>Fermer</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
