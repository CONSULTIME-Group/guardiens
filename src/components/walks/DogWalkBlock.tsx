/**
 * Lot CLE5b1 (09/12/2026) : « La balade préférée de {chien} » dans l'annonce.
 * get_property_walk décide de ce que voit le lecteur : un membre connecté lit
 * le départ (carte Plan IGN), la laisse et le texte ; un visiteur lit durée,
 * forme, distance et point d'eau, puis un lien vers la connexion.
 */
import { Suspense, useEffect, useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import { trackEvent } from "@/lib/analytics";
import {
  WALK_DISTANCE_LABELS,
  WALK_FOREST_LEASH_NOTE,
  WALK_LEASH_LABELS,
  WALK_SHAPE_LABELS,
  fetchPropertyWalk,
  visitorWalkSentence,
  walkDurationLabel,
  type PropertyWalk,
} from "@/lib/walks";

const WalkStartMap = lazy(() => import("@/components/walks/WalkStartMap"), "WalkStartMap");

function Tag({ tone, children }: { tone: "green" | "earth"; children: React.ReactNode }) {
  return (
    <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${tone === "green" ? "bg-primary/10 text-primary" : "bg-[#F4ECE2] text-[#8A5D3B]"}`}>
      {children}
    </span>
  );
}

interface Props {
  propertyId: string | null | undefined;
  dogName: string | null | undefined;
  className?: string;
}

export default function DogWalkBlock({ propertyId, dogName, className }: Props) {
  const location = useLocation();
  const [walk, setWalk] = useState<PropertyWalk | null>(null);

  useEffect(() => {
    if (!propertyId) return;
    let alive = true;
    void fetchPropertyWalk(propertyId).then((w) => { if (alive) setWalk(w); });
    return () => { alive = false; };
  }, [propertyId]);

  if (!walk || !dogName) return null;

  const title = `La balade préférée de ${dogName}`;
  const duration = walkDurationLabel(walk.duration_min);
  const tags = (
    <div className="flex flex-wrap gap-1.5">
      {duration && <Tag tone="green">{duration}</Tag>}
      {walk.shape && <Tag tone="green">{WALK_SHAPE_LABELS[walk.shape]}</Tag>}
      {walk.distance_band && <Tag tone="green">{WALK_DISTANCE_LABELS[walk.distance_band]}</Tag>}
      {walk.leash && walk.leash !== "inconnu" && <Tag tone="earth">{WALK_LEASH_LABELS[walk.leash]}</Tag>}
      {walk.water && <Tag tone="earth">Point d'eau</Tag>}
      {walk.shade && <Tag tone="earth">Ombre</Tag>}
    </div>
  );

  if (walk.viewer === "visitor") {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return (
      <section className={`space-y-3 rounded-2xl border border-border bg-card p-4 md:p-5 ${className ?? ""}`} data-testid="dog-walk-block" data-viewer="visitor">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        {tags}
        <p className="text-[15px] leading-relaxed">{visitorWalkSentence(walk)}</p>
        <Link
          to={`/login?redirect=${redirect}`}
          onClick={() => { try { void trackEvent("dog_walk_login_clicked", { metadata: { property_id: propertyId } }); } catch { /* mesure facultative */ } }}
          className="inline-flex min-h-11 items-center rounded-full border border-primary px-5 text-sm font-bold text-primary no-underline"
          data-testid="dog-walk-login"
        >
          Voir le départ et les conseils de la maison
        </Link>
      </section>
    );
  }

  const point: [number, number] | null =
    typeof walk.start_lat === "number" && typeof walk.start_lng === "number" ? [walk.start_lat, walk.start_lng] : null;

  return (
    <section className={`space-y-3 rounded-2xl border border-border bg-card p-4 md:p-5 ${className ?? ""}`} data-testid="dog-walk-block" data-viewer={walk.viewer}>
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      {point && (
        <div className="relative">
          <Suspense fallback={<div className="h-[170px] rounded-xl bg-muted" />}>
            <WalkStartMap center={point} point={point} height={170} label={`Départ de la balade : ${walk.start_label ?? ""}`} />
          </Suspense>
          <span className="pointer-events-none absolute bottom-2 left-2 z-[400] rounded-lg bg-white px-2 py-1 text-xs text-foreground shadow-sm">
            Départ : {walk.start_label}
          </span>
        </div>
      )}
      {tags}
      {walk.body && <p className="whitespace-pre-line text-[15px] leading-relaxed">{walk.body}</p>}
      {walk.leash === "liberte" && <p className="text-xs text-muted-foreground">{WALK_FOREST_LEASH_NOTE}</p>}
    </section>
  );
}
