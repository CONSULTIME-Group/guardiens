/**
 * Lot FICHE2 (16/12/2026, choix 4) : après une candidature close, les gardes
 * ouvertes aux mêmes dates dans la même ville d'abord, puis les plus proches
 * (même ville, puis même département). Rien d'affiché sans garde proche.
 */
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { rankNearbySits, type NearbySit } from "@/lib/fiche2";
import { proposalPeriod } from "@/lib/sitProposal";
import { trackEvent } from "@/lib/analytics";

interface Props {
  sit: { id: string; city: string | null; departement_code?: string | null; start_date: string | null; end_date: string | null };
}

export default function Fiche2NearbySits({ sit }: Props) {
  const { user } = useAuth();
  const [list, setList] = useState<NearbySit[] | null>(null);

  useEffect(() => {
    let alive = true;
    const today = new Date().toISOString().slice(0, 10);
    void (async () => {
      try {
        let q = supabase
          .from("sits")
          .select("id, user_id, slug, title, city, departement_code, start_date, end_date, cover_photo_url")
          .eq("status", "published")
          .eq("accepting_applications", true)
          .gte("end_date", today)
          .neq("id", sit.id)
          .order("start_date", { ascending: true })
          .limit(60);
        if (sit.departement_code) q = q.eq("departement_code", sit.departement_code);
        else if (sit.city) q = q.ilike("city", sit.city);
        const { data } = await q;
        if (!alive) return;
        const others = ((data ?? []) as Array<NearbySit & { user_id?: string | null }>)
          .filter((s) => !user?.id || s.user_id !== user.id);
        setList(
          rankNearbySits(
            { id: sit.id, city: sit.city, departement_code: sit.departement_code ?? null, start_date: sit.start_date, end_date: sit.end_date },
            others,
          ),
        );
      } catch {
        if (alive) setList([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [sit.id, sit.city, sit.departement_code, sit.start_date, sit.end_date, user?.id]);

  if (!list || list.length === 0) return null;

  return (
    <section className="mb-8" aria-labelledby="fiche2-nearby-title" data-testid="fiche2-nearby">
      <h2 id="fiche2-nearby-title" className="mb-3 font-heading text-[21px] font-semibold">
        Près de chez vous
      </h2>
      <div className="flex flex-col gap-2.5">
        {list.map((s) => (
          <Link
            key={s.id}
            to={`/annonces/${s.slug || s.id}`}
            onClick={() => trackEvent("fiche2_nearby_clicked", { source: "sit_detail", metadata: { from_sit: sit.id, to_sit: s.id } })}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 no-underline text-foreground hover:border-primary/40"
          >
            {s.cover_photo_url ? (
              <img src={s.cover_photo_url} alt="" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="h-16 w-16 shrink-0 rounded-xl bg-muted" aria-hidden="true" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-primary">
                {[s.city, proposalPeriod(s.start_date, s.end_date)].filter(Boolean).join(" · ")}
              </span>
              <span className="block text-[17px] font-semibold leading-snug line-clamp-2">{s.title}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
