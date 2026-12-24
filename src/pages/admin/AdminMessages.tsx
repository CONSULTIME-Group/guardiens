/** Lot OUT5 : qui attend encore une réponse, et la part des premiers messages qui en reçoivent une. L'équipe est comptée à part. */
import { useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import ConversationsTable from "@/components/admin/messages/ConversationsTable";
import { Headline, LINK, Panel } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { DecisionLine, PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { useAdminRead } from "@/hooks/useAdminRead";
import { daysAgo, messagingHeadline, normalizeMessaging, share, type Messaging } from "@/lib/admin/technique";
import { Link, useSearchParams } from "@/lib/router-compat";

const member = (id: string | null, name: string) => (id ? <Link to={`/admin/users?id=${id}`} className="font-semibold underline underline-offset-4">{name}</Link> : name);
const Item = ({ children, since }: { children: React.ReactNode; since: string }) => (
  <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-2.5 text-base text-foreground"><span className="min-w-0">{children}</span><span className="text-[15px] text-muted-foreground">{daysAgo(since)}</span></li>
);

const Waiting = ({ m }: { m: Messaging }) => {
  const [open, setOpen] = useState<"candidates" | "contacts" | null>(null);
  const n = m.candidates.reduce((sum, c) => sum + c.n, 0), k = m.contacts.length;
  if (n + k === 0) return <Panel title="Ils attendent encore"><p className="py-3 text-base text-foreground">Personne n'attend depuis plus de 3 jours.</p></Panel>;
  const toggle = (id: "candidates" | "contacts") => ({ "aria-expanded": open === id, onClick: () => setOpen(open === id ? null : id) });
  return (
    <Panel title="Ils attendent encore" intro="Premier message sans réponse depuis plus de 3 jours.">
      {n > 0 && (
        <>
          <ul><DecisionLine title={`${n} candidat${n > 1 ? "s" : ""}, sur ${m.candidates.length > 1 ? `${m.candidates.length} annonces` : "une annonce"} en ligne`} text={m.candidates.length > 1 ? "Les propriétaires n'ont pas répondu." : "Le propriétaire n'a pas répondu."}>
            <Button className={PILL} {...toggle("candidates")}>{open === "candidates" ? "Refermer" : m.candidates.length > 1 ? "Voir ces annonces" : "Voir l'annonce"}</Button>
          </DecisionLine></ul>
          {open === "candidates" && <ul className="mb-3 divide-y divide-border border-t border-border">{m.candidates.map((c) => (
            <Item key={c.sitId} since={c.since}><Link to={`/annonces/${c.sitId}`} className="font-semibold underline underline-offset-4">{c.title}</Link>, {member(c.ownerId, c.owner)} : {c.n} candidat{c.n > 1 ? "s" : ""}</Item>
          ))}</ul>}
        </>
      )}
      {k > 0 && (
        <>
          <ul className={n > 0 ? "border-t border-border" : ""}><DecisionLine title={k > 1 ? `${k} gardiens contactés par un propriétaire` : "1 gardien contacté par un propriétaire"} text={k > 1 ? "Ils n'ont pas répondu." : "Il n'a pas répondu."}>
            <Button variant="outline" className={PILL} {...toggle("contacts")}>{open === "contacts" ? "Refermer" : k > 1 ? `Voir les ${k}` : "Voir"}</Button>
          </DecisionLine></ul>
          {open === "contacts" && <ul className="mb-3 divide-y divide-border border-t border-border">{m.contacts.map((c) => (
            <Item key={`${c.fromId}-${c.toId}-${c.since}`} since={c.since}>{member(c.toId, c.to)}, contacté par {member(c.fromId, c.from)}</Item>
          ))}</ul>}
        </>
      )}
    </Panel>
  );
};

const AdminMessages = () => {
  // ?conversation= : ouvre ce fil directement (fiche membre, signalement, Vue d'ensemble).
  const [params, setParams] = useSearchParams();
  const focus = params.get("conversation");
  const [reading, setReading] = useState(false);
  const { data, isError, refetch } = useAdminRead("admin_messaging_overview", "Messagerie", normalizeMessaging);
  const clear = () => { const next = new URLSearchParams(params); next.delete("conversation"); setParams(next, { replace: true }); setReading(true); };
  const talks = (
    <Panel title="Lire une conversation" intro="Seulement pour un signalement ou une demande d'aide. Chaque lecture reste au journal.">
      {focus || reading ? <div className="py-4"><ConversationsTable focusConversationId={focus} onClearFocusConversation={clear} /></div>
        : <div className="pb-4 pt-3"><Button variant="outline" className={PILL} onClick={() => setReading(true)}>Chercher un membre</Button></div>}
    </Panel>
  );
  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Messagerie" />
      <Headline {...(data && messagingHeadline(data))} wait={isError ? "" : "Lecture de la messagerie…"} />
      <div className="grid gap-5">
        {focus && talks}
        {isError && !data && <ErrorState detail="Messagerie" onRetry={() => void refetch()} />}
        {!data && !isError && <LoadingState />}
        {data && <Waiting m={data} />}
        {data && data.kinds.length > 0 && (
          <Panel title="Sur 30 jours" intro={data.team.started > 0 ? `Les messages de l'équipe sont comptés à part : ${data.team.started} conversation${data.team.started > 1 ? "s" : ""} ouverte${data.team.started > 1 ? "s" : ""}, ${data.team.answered} avec une réponse.` : undefined}>
            <table className="mb-2 mt-2 w-full text-base">
              <thead className="text-[13px] text-muted-foreground"><tr><th scope="col" className="sr-only">Conversation</th><th scope="col" className="pb-2 text-right font-medium">Ouvertes</th><th scope="col" className="pb-2 pl-3 text-right font-medium">Avec réponse</th><th scope="col" className="pb-2 pl-3 text-right font-medium">Part</th></tr></thead>
              <tbody>{data.kinds.map((k) => (
                <tr key={k.label} className="border-t border-border tabular-nums"><th scope="row" className="py-3 pr-2 text-left font-semibold text-foreground sm:text-[17px]">{k.label}</th><td className="text-right">{k.started}</td><td className="text-right">{k.answered}</td><td className="text-right font-semibold">{share(k.answered, k.started)} %</td></tr>
              ))}</tbody>
            </table>
          </Panel>
        )}
        {!focus && talks}
        <p><Link to="/admin/audit" className={LINK}>Voir le journal</Link></p>
      </div>
    </div>
  );
};

export default AdminMessages;
