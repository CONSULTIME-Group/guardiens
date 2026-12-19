/**
 * Lot CLE11 : la balade en fin de garde, dans la fenêtre de remerciement de
 * l'avis du gardien. Affichée quand la garde comptait un chien.
 */
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { shareWalkPath } from "@/lib/walks";
import { useKeysEnabled } from "@/hooks/useKeysGrades";
import {
  walkAfterSitIntro,
  walkAfterSitMeta,
  walkAfterSitTitle,
  walkThankError,
  type WalkSitContext,
} from "@/lib/walkAfterSit";

export default function WalkAfterSit({ sitId }: { sitId: string }) {
  const [ctx, setCtx] = useState<WalkSitContext | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [thanked, setThanked] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const { enabled: keysEnabled } = useKeysEnabled();

  useEffect(() => {
    let alive = true;
    supabase
      .rpc("walk_sit_context" as never, { p_sit: sitId } as never)
      .then(({ data, error: e }) => {
        if (!alive || e || !data) return;
        setCtx(data as unknown as WalkSitContext);
      });
    return () => {
      alive = false;
    };
  }, [sitId]);

  if (!ctx || !ctx.has_dog) return null;

  const thank = async (walkId: string) => {
    setBusy(walkId);
    setError(null);
    const { error: e } = await supabase.rpc("walk_thank_from_sit" as never, { p_walk: walkId, p_sit: sitId } as never);
    setBusy(null);
    if (e) {
      setError(walkThankError(e.message));
      return;
    }
    setThanked((t) => ({ ...t, [walkId]: true }));
    void trackEvent("walk_thanked", { metadata: { source: "review_thanks" } });
  };

  return (
    <div className="space-y-3 rounded-lg bg-[#F1E6D4] p-4" data-testid="review-share-walk">
      <p className="font-heading text-lg font-semibold text-foreground">{walkAfterSitTitle(ctx)}</p>
      <p className="text-sm text-[#3D3A33]">{walkAfterSitIntro(ctx)}</p>
      {ctx.walks.length > 0 && (
        <ul className="divide-y divide-[#E4D3BF]" data-testid="walk-after-sit-list">
          {ctx.walks.map((w) => {
            const done = w.thanked || thanked[w.id];
            return (
              <li key={w.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <Link to={`/guides/${w.guide_slug}/balades/${w.slug}`} className="block text-[15px] font-semibold text-foreground hover:underline">
                    {w.name}
                  </Link>
                  <span className="text-[13px] text-[#524E47]">{walkAfterSitMeta(w)}</span>
                </span>
                {w.own ? (
                  <span className="shrink-0 text-[13px] text-[#524E47]">Votre balade</span>
                ) : done ? (
                  <span className="inline-flex min-h-10 shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-primary" data-testid="walk-after-sit-thanked">
                    <Heart className="h-4 w-4 fill-current" aria-hidden="true" /> Merci envoyé
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void thank(w.id)}
                    disabled={busy === w.id}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary px-3.5 text-[13.5px] font-semibold text-primary hover:bg-primary/5 disabled:opacity-60"
                    data-testid="walk-after-sit-thank"
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" /> Merci pour la balade
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="text-[13px] text-[#8A3B2E]" role="status">{error}</p>}
      {ctx.walks.length > 0 && <p className="text-sm text-[#3D3A33]">Votre parcours à vous ?</p>}
      <Button asChild className="min-h-11 w-full sm:w-auto">
        <Link
          to={shareWalkPath({ sit: sitId })}
          onClick={() => {
            void trackEvent("walk_share_opened", { metadata: { source: "review_thanks" } });
          }}
        >
          Partager une balade
        </Link>
      </Button>
      {keysEnabled && <p className="text-[12.5px] text-[#524E47]">+10 points quand elle est publiée, après relecture.</p>}
    </div>
  );
}
