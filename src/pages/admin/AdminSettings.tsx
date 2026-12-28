/** Lot OUT5 : un interrupteur, un effet. Chaque changement se confirme et reste au journal (admin_set_setting). */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Headline, LINK, Panel } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { invalidateFeatureFlag } from "@/hooks/useFeatureFlag";
import { reportAdminReadError } from "@/lib/admin/readError";
import { SETTING_GROUPS, settingsHeadline, type FlagRow, type Setting } from "@/lib/admin/technique";
import { Link } from "@/lib/router-compat";

const KEY = ["admin-settings"];
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

const AdminSettings = () => {
  const client = useQueryClient();
  const [asked, setAsked] = useState<{ setting: Setting; next: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, isError, refetch } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data, error } = await supabase.from("feature_flags").select("key, enabled, applies_since");
      if (error) { reportAdminReadError("Réglages", error); throw error; }
      return (data ?? []) as FlagRow[];
    },
  });
  const close = () => { setAsked(null); setNote(""); };
  const apply = async () => {
    if (!asked) return;
    setBusy(true);
    const { error } = await supabase.rpc("admin_set_setting" as never, { p_key: asked.setting.key, p_enabled: asked.next, p_note: note.trim() || null } as never);
    setBusy(false);
    if (error) { toast.error("Le réglage n'a pas changé. Réessayez."); return; }
    toast.success(`« ${asked.setting.label} » : ${asked.next ? "allumé" : "éteint"}.`);
    invalidateFeatureFlag(asked.setting.key);
    close();
    void client.invalidateQueries({ queryKey: KEY });
    void client.invalidateQueries({ queryKey: ["admin-read", "admin_journal"] });
  };

  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Réglages" />
      <Headline lead={data && settingsHeadline(data)} detail="Chaque changement demande une confirmation et reste au journal." wait={isError ? "" : "Lecture des réglages…"} />
      {isError && !data && <ErrorState detail="Réglages" onRetry={() => void refetch()} />}
      {!data && !isError && <LoadingState />}
      {data && (
        <div className="grid gap-5">
          {SETTING_GROUPS.map((g) => (
            <Panel key={g.title} title={g.title}>
              <ul className="divide-y divide-border">
                {g.settings.flatMap((s) => {
                  const row = data.find((r) => r.key === s.key);
                  if (!row) return [];
                  return [(
                    <li key={s.key} className="flex items-center justify-between gap-4 py-3 sm:gap-7">
                      <div className="min-w-0">
                        <p className="text-[17px] font-semibold text-foreground" id={`reglage-${s.key}`}>{s.label}</p>
                        <p className="mt-0.5 text-[15px] leading-normal text-muted-foreground">{s.text}{row.applies_since && s.key === "mandatory_affinity_onboarding" ? ` Comptes créés depuis le ${day(row.applies_since)}.` : ""}</p>
                      </div>
                      <span className="flex min-h-11 shrink-0 items-center gap-2.5 text-base text-foreground">
                        <span aria-hidden="true">{row.enabled ? "Allumé" : "Éteint"}</span>
                        <Switch checked={row.enabled} aria-labelledby={`reglage-${s.key}`} onCheckedChange={(next) => setAsked({ setting: s, next })} />
                      </span>
                    </li>
                  )];
                })}
              </ul>
            </Panel>
          ))}
          <p className="text-base text-foreground">Les deux seuils du score se règlent dans <Link to="/admin/affinity" className={LINK}>Score d'affinité</Link>.</p>
        </div>
      )}
      <AlertDialog open={!!asked} onOpenChange={(o) => { if (!o && !busy) close(); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{asked?.next ? "Allumer" : "Éteindre"} « {asked?.setting.label.replace(/^« | »$/g, "")} » ?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">{asked?.next ? asked.setting.text : asked?.setting.off}</AlertDialogDescription>
          </AlertDialogHeader>
          <label className="block text-base font-semibold text-foreground">Pourquoi, pour s'en souvenir
            <Input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} className="mt-1.5 h-12 text-base font-normal" />
          </label>
          <AlertDialogFooter>
            <Button variant="outline" className="min-h-12 rounded-full px-5 text-base font-semibold" disabled={busy} onClick={() => void apply()}>{busy ? "Enregistrement…" : asked?.next ? "Allumer" : "Éteindre"}</Button>
            <Button className="min-h-12 rounded-full px-5 text-base font-semibold" disabled={busy} onClick={close}>{asked?.next ? "Laisser éteint" : "Laisser allumé"}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSettings;
