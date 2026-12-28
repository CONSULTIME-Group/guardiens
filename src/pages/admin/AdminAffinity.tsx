/** Lot OUT5 : quand le score s'affiche, pourquoi il manque, et les deux seuils qui en décident. */
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Headline, Panel } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminRead } from "@/hooks/useAdminRead";
import { affinityHeadline, fr, normalizeAffinity, thresholdEffect, type Affinity } from "@/lib/admin/technique";

const Thresholds = ({ a }: { a: Affinity }) => {
  const client = useQueryClient();
  const [criteria, setCriteria] = useState(String(a.minCriteria));
  const [score, setScore] = useState(String(a.minScore));
  useEffect(() => { setCriteria(String(a.minCriteria)); setScore(String(a.minScore)); }, [a.minCriteria, a.minScore]);
  const c = Number(criteria), s = Number(score);
  const valid = Number.isInteger(c) && c >= 1 && c <= 5 && Number.isInteger(s) && s >= 20 && s <= 60;
  const changes = [["affinity_min_common_criteria", c, a.minCriteria], ["affinity_min_score_percent", s, a.minScore]].filter(([, next, now]) => next !== now) as [string, number, number][];
  const save = async () => {
    for (const [key, value] of changes) {
      const { error } = await supabase.rpc("admin_set_setting" as never, { p_key: key, p_value: value } as never);
      if (error) { toast.error("Le seuil n'a pas changé. Réessayez."); break; }
      if (key === changes[changes.length - 1][0]) toast.success("Seuils enregistrés. Les membres les voient à leur prochaine visite.");
    }
    void client.invalidateQueries({ queryKey: ["admin-read"] });
  };
  const field = "mt-2 flex items-center gap-2.5 text-[17px]";
  return (
    <Panel title="Quand l'afficher">
      <div className="mb-5 mt-3 grid gap-6 sm:grid-cols-2">
        <div>
          <label className="block text-[17px] font-semibold text-foreground">À partir de
            <span className={field}><Input type="number" inputMode="numeric" min={1} max={5} value={criteria} onChange={(e) => setCriteria(e.target.value)} aria-describedby="seuil-criteres" className="h-12 w-24 text-lg" /><span className="font-normal">critère{c > 1 ? "s" : ""} en commun</span></span>
          </label>
          <p id="seuil-criteres" className="mt-2 text-[15px] text-muted-foreground">{c === a.minCriteria ? `${fr(a.tooFew)} score${a.tooFew > 1 ? "s" : ""} masqué${a.tooFew > 1 ? "s" : ""} pour cette raison en 30 jours.` : c >= 1 && c <= 5 ? (c > a.minCriteria ? "Moins de scores s'afficheront, sur des bases plus solides." : "Plus de scores s'afficheront, sur des bases plus fragiles.") : "Un nombre de 1 à 5."}</p>
        </div>
        <div>
          <label className="block text-[17px] font-semibold text-foreground">Et d'au moins
            <span className={field}><Input type="number" inputMode="numeric" min={20} max={60} value={score} onChange={(e) => setScore(e.target.value)} aria-describedby="seuil-score" className="h-12 w-24 text-lg" /><span className="font-normal">%</span></span>
          </label>
          <p id="seuil-score" className="mt-2 text-[15px] text-muted-foreground" aria-live="polite">{thresholdEffect(a, s)}</p>
        </div>
      </div>
      <div className="pb-4">
        <ConfirmDialog
          trigger={<Button className={PILL} disabled={!valid || changes.length === 0}>Enregistrer</Button>}
          title="Changer les seuils du score ?"
          description={`Le score s'affichera à partir de ${criteria} critère${c > 1 ? "s" : ""} en commun et de ${score} %, partout sur le site.`}
          confirmLabel="Enregistrer"
          onConfirm={save}
        />
      </div>
    </Panel>
  );
};

const AdminAffinity = () => {
  const { data, isError, refetch } = useAdminRead("admin_affinity_overview", "Affinité", normalizeAffinity);
  const max = Math.max(1, ...(data?.reasons ?? []).map((r) => r.n));
  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Score d'affinité" />
      <Headline {...(data && affinityHeadline(data))} wait={isError ? "" : "Lecture des scores…"} />
      {isError && !data && <ErrorState detail="Score d'affinité" onRetry={() => void refetch()} />}
      {!data && !isError && <LoadingState />}
      {data && (
        <div className="grid gap-5">
          {data.reasons.length > 0 && (
            <Panel title="Pourquoi le score ne s'affiche pas" intro={`${fr(data.hidden)} fois en 30 jours, sur ${fr(data.shown + data.hidden)} passages d'un membre devant une annonce ou un profil.`}>
              <ul className="mt-1 divide-y divide-border">
                {data.reasons.map((r) => (
                  <li key={r.label} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-3 text-[17px] text-foreground sm:grid-cols-[minmax(0,420px)_1fr_70px]">
                    <span>{r.label}</span>
                    <span aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-muted max-sm:order-last max-sm:col-span-2"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(1, (r.n / max) * 100)}%` }} /></span>
                    <strong className="text-right tabular-nums">{fr(r.n)}</strong>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Thresholds a={data} />
        </div>
      )}
    </div>
  );
};

export default AdminAffinity;
