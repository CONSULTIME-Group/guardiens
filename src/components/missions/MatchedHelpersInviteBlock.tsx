/**
 * Bloc d'invitation directe affiché au propriétaire d'une mission fraîchement
 * publiée. Liste jusqu'à 5 aidants dont les compétences correspondent à la
 * catégorie de la mission, classés par proximité si géoloc disponible.
 *
 * Chaque invitation déclenche la RPC `invite_helper_to_mission` qui crée une
 * notification côté aidant (dédup 7 jours, vérification ownership).
 *
 * Affiché uniquement si :
 *   - l'utilisateur courant est l'auteur de la mission
 *   - la mission est encore ouverte
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Check, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { MISSION_TO_SKILL } from "@/components/missions/connected/constants";
import { haversineDistance } from "@/lib/geocode";
import { avatarImageUrl } from "@/lib/storageImage";

interface Props {
  missionId: string;
  missionCategory: string;
  ownerId: string;
  ownerLat?: number | null;
  ownerLng?: number | null;
}

type Helper = {
  id: string;
  first_name: string | null;
  avatar_url: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  distance?: number | null;
};

const MAX_HELPERS = 5;
const SEARCH_RADIUS_KM = 50;

export default function MatchedHelpersInviteBlock({
  missionId,
  missionCategory,
  ownerId,
  ownerLat,
  ownerLng,
}: Props) {
  const { toast } = useToast();
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [loading, setLoading] = useState(true);
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Set<string>>(new Set());

  const skillKey = useMemo(() => MISSION_TO_SKILL[missionCategory], [missionCategory]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Lot E6 : lecture dans un carré d'environ 50 km autour du besoin (avant :
      // 30 profils pris au hasard en France, presque jamais proches). Une
      // catégorie sans assez de personnes compétentes retombe sur la proximité.
      const box = (q: any) => (ownerLat != null && ownerLng != null
        ? q.gte("latitude_approx", ownerLat - 0.5).lte("latitude_approx", ownerLat + 0.5)
          .gte("longitude_approx", ownerLng - 0.75).lte("longitude_approx", ownerLng + 0.75)
        : q);
      const read = (withSkill: boolean) => {
        let query = box(supabase
          .from("public_profiles")
          .select("id, first_name, avatar_url, city, latitude_approx, longitude_approx, skill_categories, available_for_help")
          .eq("available_for_help", true)
          .neq("id", ownerId));
        if (withSkill && skillKey) query = query.contains("skill_categories", [skillKey]);
        return query.limit(500);
      };
      let { data } = await read(true);
      if (skillKey && (data?.length ?? 0) < MAX_HELPERS) {
        const all = await read(false);
        const seen = new Set((data ?? []).map((h: any) => h.id));
        data = [...(data ?? []), ...((all.data ?? []) as any[]).filter((h: any) => !seen.has(h.id))];
      }

      if (cancelled || !data) return;

      const enriched: Helper[] = data.map((h: any) => {
        let distance: number | null = null;
        if (ownerLat != null && ownerLng != null && h.latitude_approx != null && h.longitude_approx != null) {
          distance = haversineDistance(ownerLat, ownerLng, h.latitude_approx, h.longitude_approx);
        }
        return { ...h, distance };
      });

      // Filtre proximité quand le besoin a des coordonnées ; sinon, on garde tout.
      const filtered = enriched.filter((h) => (ownerLat == null || ownerLng == null)
        ? true
        : h.distance != null && h.distance <= SEARCH_RADIUS_KM);

      // Tri : personnes au savoir-faire demandé d'abord, puis distance
      // croissante, sans distance ensuite.
      const hasSkill = (h: any) => !!skillKey && Array.isArray(h.skill_categories) && h.skill_categories.includes(skillKey);
      filtered.sort((a, b) => {
        const sa = hasSkill(a) ? 0 : 1;
        const sb = hasSkill(b) ? 0 : 1;
        if (sa !== sb) return sa - sb;
        if (a.distance != null && b.distance != null) return a.distance - b.distance;
        if (a.distance != null) return -1;
        if (b.distance != null) return 1;
        return 0;
      });

      setHelpers(filtered.slice(0, MAX_HELPERS));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [skillKey, ownerId, ownerLat, ownerLng]);

  const handleInvite = async (helperId: string, firstName: string | null) => {
    setPending((p) => new Set(p).add(helperId));
    const { data: notifId, error } = await supabase.rpc("invite_helper_to_mission", {
      p_mission_id: missionId,
      p_helper_id: helperId,
    });
    setPending((p) => { const n = new Set(p); n.delete(helperId); return n; });

    if (error) {
      toast({
        title: "Invitation impossible",
        description: "Réessayez dans un instant.",
        variant: "destructive",
      });
      return;
    }
    setInvited((p) => new Set(p).add(helperId));

    // Si la RPC a effectivement créé la notif (non null = pas de dédup 7j),
    // on déclenche l'email transactionnel en best-effort (silencieux si erreur).
    if (notifId) {
      supabase.functions.invoke("notify-mission-invitation", {
        body: { mission_id: missionId, helper_id: helperId },
      }).catch(() => {});
    }

    toast({
      title: "Invitation envoyée",
      description: `${firstName || "Ce membre"} recevra une notification.`,
    });
  };

  if (loading || helpers.length === 0) return null;

  return (
    <div className="rounded-xl border border-primary/20 bg-card p-5 mb-6">
      <h3 className="font-heading text-base font-semibold text-foreground">
        Invitez directement des aidants qui correspondent
      </h3>
      <p className="text-sm text-muted-foreground mt-1">
        {skillKey
          ? "Ces membres ont déclaré la compétence qui colle à votre demande, et se sont rendus disponibles."
          : "Ces membres se sont rendus disponibles pour aider près de chez vous."}
      </p>
      <ul className="mt-4 divide-y divide-border">
        {helpers.map((h) => {
          const isInvited = invited.has(h.id);
          const isPending = pending.has(h.id);
          return (
            <li key={h.id} className="flex items-center gap-3 py-3">
              {h.avatar_url ? (
                <img
                  src={avatarImageUrl(h.avatar_url, 40)}
                  alt=""
                  loading="lazy"
                  className="h-10 w-10 rounded-full object-cover border border-border shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">
                  {h.first_name?.charAt(0) || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <Link
                  to={`/gardiens/${h.id}`}
                  className="text-sm font-medium text-foreground hover:underline truncate inline-block max-w-full"
                >
                  {h.first_name || "Membre"}
                </Link>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {h.city && (
                    <>
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{h.city}</span>
                    </>
                  )}
                  {h.distance != null && (
                    <span className="shrink-0">· {Math.round(h.distance)} km</span>
                  )}
                </div>
              </div>
              {isInvited ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-success shrink-0">
                  <Check className="h-3.5 w-3.5" />
                  Invité
                </span>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => handleInvite(h.id, h.first_name)}
                  className="shrink-0"
                >
                  {isPending ? "..." : "Inviter"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
