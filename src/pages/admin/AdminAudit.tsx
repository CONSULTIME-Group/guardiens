/** Lot OUT5 : ce que l'équipe a fait sur le site, jour par jour, en phrases. */
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Headline, Panel } from "@/components/admin/Panel";
import { ErrorState, LoadingState } from "@/components/admin/ui";
import { PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { reportAdminReadError } from "@/lib/admin/readError";
import { dayTitle, fr, journalDays, type JournalRow } from "@/lib/admin/technique";
import { Link } from "@/lib/router-compat";

const STEP = 60;
const AdminAudit = () => {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(STEP);
  useEffect(() => { const t = setTimeout(() => { setSearch(query.trim()); setLimit(STEP); }, 300); return () => clearTimeout(t); }, [query]);
  const { data, isError, refetch } = useQuery({
    queryKey: ["admin-read", "admin_journal", search, limit],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_journal" as never, { p_search: search || null, p_limit: limit } as never);
      if (error) { reportAdminReadError("Journal", error); throw error; }
      const r = (data ?? {}) as { last_90_days?: number; total?: number; rows?: JournalRow[] };
      return { recent: r.last_90_days ?? 0, total: r.total ?? 0, rows: r.rows ?? [] };
    },
  });
  const days = journalDays(data?.rows ?? []);
  return (
    <div className="mx-auto max-w-[1160px]">
      <AdminPageHeader title="Journal" />
      <Headline lead={data && (data.recent > 0 ? `${fr(data.recent)} geste${data.recent > 1 ? "s" : ""} en 90 jours.` : "Aucun geste depuis 90 jours.")} detail="Ce que l'équipe a fait sur le site, jour par jour." wait={isError ? "" : "Lecture du journal…"} />
      <label className="mb-6 block">
        <span className="text-base font-semibold text-foreground">Trouver un geste</span>
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Un prénom, un article, une annonce" className="mt-1.5 h-12 rounded-full px-5 text-base" />
      </label>
      {isError && !data && <ErrorState detail="Journal" onRetry={() => void refetch()} />}
      {!data && !isError && <LoadingState />}
      {data && days.length === 0 && <p className="text-base text-foreground" role="status">{search ? `Aucun geste pour « ${search} ». Essayez un mot plus court.` : "Rien au journal."}</p>}
      <div className="grid gap-5">
        {days.map((d) => (
          <Panel key={d.day} title={dayTitle(d.day)}>
            <ul className="mt-1 divide-y divide-border">
              {d.lines.map((l) => (
                <li key={l.key} className="py-3">
                  <p className="text-[17px] font-semibold text-foreground [overflow-wrap:anywhere]">{l.text}</p>
                  <p className="text-[15px] text-muted-foreground [overflow-wrap:anywhere]">{l.to ? <Link to={l.to} className="underline underline-offset-4">{l.area}</Link> : l.area}{l.detail ? ` · ${l.detail}` : ""}</p>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
        {data && data.total > data.rows.length && <div><Button variant="outline" className={PILL} onClick={() => setLimit(limit + STEP * 2)}>Voir les jours précédents</Button></div>}
      </div>
    </div>
  );
};

export default AdminAudit;
