/** Lot OUT2 : ce qui attend l'équipe au sujet des membres, puis ce qui est déjà réglé. */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { competenceInsertError } from "@/lib/admin/competenceErrors";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { reportAdminReadError } from "@/lib/admin/readError";
import { checksHeadline, doneLines, matchSkills, names, nearSkills, normalizeMemberChecks, oldSkillsWaiting, openQueues, type MemberChecks, type ProposedSkill } from "@/lib/admin/memberChecks";

const PANEL = "rounded-2xl border border-border bg-card px-4 pb-2 pt-5 sm:px-6";
const H2 = "font-heading text-xl font-semibold text-foreground sm:text-[22px]";

const Skill = ({ skill, library, busy, onAccept, onReplace, onRefuse }: {
  skill: ProposedSkill; library: string[]; busy: boolean; onAccept: () => void; onReplace: () => void; onRefuse: () => void;
}) => {
  const near = nearSkills(skill.label, library);
  const who = skill.members.length > 0 && skill.members.length <= 3 ? names(skill.members) : `${skill.count} membre${skill.count > 1 ? "s" : ""}`;
  return (
    <li className="flex flex-col gap-3.5 py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div>
        <p className="text-lg font-semibold text-foreground">{skill.label}</p>
        <p className="mt-0.5 text-[15px] leading-normal text-muted-foreground">
          Proposée par {who}. {near.length ? `Dans la liste : ${names(near.map((n) => `«\u00a0${n}\u00a0»`))}.` : "Aucune compétence proche dans la liste."}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button size="sm" className="h-12 px-4 text-base sm:px-5" disabled={busy} onClick={onAccept}>Accepter</Button>
        <Button variant="outline" className="h-12 px-3.5 text-base sm:px-5" disabled={busy} onClick={onReplace}>Remplacer</Button>
        <ConfirmDialog
          trigger={<Button variant="outline" className="h-12 px-3.5 text-base sm:px-5" disabled={busy}>Refuser</Button>}
          title={`Refuser « ${skill.label} » ?`}
          description={`Elle quitte le profil de ${who}, qui reçoit une notification.`}
          confirmLabel="Refuser"
          onConfirm={onRefuse}
        />
      </div>
    </li>
  );
};

const ReplaceDialog = ({ skill, library, busy, onClose, onPick }: { skill: ProposedSkill | null; library: string[]; busy: boolean; onClose: () => void; onPick: (to: string) => void }) => {
  const [query, setQuery] = useState("");
  const near = skill ? nearSkills(skill.label, library) : [];
  const found = query.trim() ? matchSkills(query, library) : [...near, ...library.filter((l) => !near.includes(l))];
  return (
    <Dialog open={!!skill} onOpenChange={(o) => { if (!o) { setQuery(""); onClose(); } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{`Remplacer «\u00a0${skill?.label ?? ""}\u00a0»`}</DialogTitle>
          <DialogDescription>La compétence choisie prend sa place sur le profil, et la personne reçoit une notification.</DialogDescription>
        </DialogHeader>
        <label className="block">
          <span className="text-[15px] text-muted-foreground">Chercher dans la liste</span>
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="mt-1.5 h-12 text-base" placeholder="Exemple : repas, promenade" />
        </label>
        <ul className="max-h-[320px] divide-y divide-border overflow-y-auto border-t border-border" aria-label="Compétences de la liste">
          {found.map((l) => (
            <li key={l}><button type="button" disabled={busy} onClick={() => { setQuery(""); onPick(l); }} className="flex min-h-12 w-full items-center px-1 text-left text-base text-foreground hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{l}</button></li>
          ))}
        </ul>
        {found.length === 0 && <p role="status" className="text-base text-muted-foreground">Aucune compétence pour « {query.trim()} ».</p>}
      </DialogContent>
    </Dialog>
  );
};

const Waiting = ({ x }: { x: MemberChecks }) => {
  const old = oldSkillsWaiting(x);
  const rows = [...openQueues(x), ...(old > 0 ? [{ key: "old", to: "/admin/skills", action: "Relire", text: `${old} compétence${old > 1 ? "s" : ""} libre${old > 1 ? "s" : ""} à relire` }] : [])];
  if (rows.length === 0) return null;
  return (
    <section className={PANEL} aria-label="À traiter">
      <h2 className={H2}>À traiter</h2>
      <ul className="mt-3 divide-y divide-border border-t border-border">
        {rows.map((q) => (
          <li key={q.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="text-[17px] font-semibold text-foreground">{q.text}</span>
            <Button asChild size="sm" className="h-12 px-6 text-base"><Link to={q.to} aria-label={`${q.action} : ${q.text}`}>{q.action}</Link></Button>
          </li>
        ))}
      </ul>
    </section>
  );
};

const AdminMemberChecks = () => {
  const [busy, setBusy] = useState(false);
  const [replacing, setReplacing] = useState<ProposedSkill | null>(null);
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin_dashboard_snapshot", "member-checks"], staleTime: 0, refetchOnMount: "always",
    queryFn: async () => {
      const { data: raw, error } = await supabase.rpc("admin_member_checks" as never);
      if (error) { reportAdminReadError("Contrôles des membres", error); throw error; }
      return normalizeMemberChecks(raw);
    },
  });

  const run = async (write: () => PromiseLike<{ error: { message: string; code?: string } | null }>, done: string, failed: (e: { message: string; code?: string }) => string) => {
    setBusy(true);
    const { error } = await write();
    setBusy(false);
    if (error) { toast.error(failed(error)); return false; }
    toast.success(done);
    refreshAdminBadges();
    await refetch();
    return true;
  };
  const accept = async (k: ProposedSkill) => {
    const ok = await run(() => supabase.from("competences_validees").insert({ label: k.label, categorie: "competences_savoirs" } as never),
      `« ${k.label} » rejoint la liste commune.`, (e) => competenceInsertError(e as never, k.label));
    if (ok) await logAdminAction({ action: "accept_competence_label", targetType: "competence", targetId: null as never, metadata: { label: k.label } });
  };
  const replace = async (k: ProposedSkill, to: string) => {
    const ok = await run(() => supabase.rpc("admin_replace_competence_label" as never, { p_from: k.label, p_to: to } as never) as never,
      `« ${k.label} » devient « ${to} », la personne est prévenue.`, (e) => `Remplacement impossible : ${e.message}`);
    if (ok) setReplacing(null);
  };
  const refuse = async (k: ProposedSkill) => {
    const ok = await run(() => supabase.rpc("admin_reject_competence_label", { p_label: k.label }) as never,
      `« ${k.label} » retirée, la personne est prévenue.`, (e) => `Refus impossible : ${e.message}`);
    if (ok) await logAdminAction({ action: "reject_competence_label", targetType: "competence", targetId: null as never, metadata: { label: k.label, submissions: k.count } });
  };

  const head = data ? checksHeadline(data) : null;
  return (
    <div className="mx-auto max-w-[1040px]">
      <AdminPageHeader title="Contrôles des membres" />
      {isError && !data ? <ErrorState detail="Contrôles des membres" onRetry={() => void refetch()} /> : !data || !head ? <LoadingState /> : (
        <div className="space-y-6">
          <p className="max-w-[720px] text-[17px] leading-relaxed text-foreground sm:text-lg" data-testid="checks-headline"><strong>{head.lead}</strong> {head.detail}</p>
          <Waiting x={data} />
          {data.skills.length > 0 && (
            <section className={PANEL} aria-label="Compétences proposées">
              <h2 className={H2}>{data.skills.length > 1 ? `${data.skills.length} compétences proposées` : "1 compétence proposée"}</h2>
              <p className="mt-1.5 text-[15px] leading-normal text-muted-foreground">Accepter l'ajoute à la liste commune. Remplacer met une compétence existante sur le profil. Refuser la retire du profil.</p>
              <ul className="mt-2 divide-y divide-border">
                {data.skills.map((k) => <Skill key={k.label} skill={k} library={data.library} busy={busy} onAccept={() => void accept(k)} onReplace={() => setReplacing(k)} onRefuse={() => void refuse(k)} />)}
              </ul>
            </section>
          )}
          <section className={PANEL} aria-label="Déjà réglé">
            <h2 className={H2}>Déjà réglé</h2>
            <p className="mt-1.5 text-[15px] text-muted-foreground">Chaque ligne ouvre l'historique complet.</p>
            <ul className="mt-3 divide-y divide-border border-t border-border">
              {doneLines(data).map((l) => (
                <li key={l.to} className="relative flex flex-col gap-0.5 py-3.5 hover:bg-accent/40 sm:flex-row sm:items-baseline sm:gap-6">
                  <Link to={l.to} className="rounded text-[17px] font-semibold text-foreground after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-[210px] sm:shrink-0">{l.label}</Link>
                  <span className="text-base leading-normal text-foreground">{l.text}{l.more && <span className="mt-0.5 block text-[15px] text-muted-foreground">{l.more}</span>}</span>
                </li>
              ))}
            </ul>
          </section>
          <ReplaceDialog skill={replacing} library={data.library} busy={busy} onClose={() => setReplacing(null)} onPick={(to) => replacing && void replace(replacing, to)} />
        </div>
      )}
    </div>
  );
};

export default AdminMemberChecks;
