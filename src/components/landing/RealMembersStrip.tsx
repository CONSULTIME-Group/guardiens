import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/react";
import { supabase } from "@/integrations/supabase/client";
import { usePublicStats } from "@/hooks/usePublicStats";
import { useInView } from "@/hooks/useInView";
import { avatarImageUrl } from "@/lib/storageImage";
import { publicFirstName } from "@/lib/displayName";

interface Member {
  id: string;
  first_name: string;
  city: string | null;
  avatar_url: string | null;
}

/**
 * Bandeau de preuve sociale authentique pour la Landing :
 * - Compteur live du nombre de membres réels (profils avec prénom + ville)
 * - Mosaïque d'avatars de 14 membres réels, liés à leur profil public
 *
 * Aucune citation textuelle n'est inventée à leur place : on se contente de
 * montrer qu'ils existent et de pointer vers leurs profils publics. Les
 * citations détaillées vivent dans la section témoignages anonymisés.
 */
const STRIP_SIZE = 14;

const RealMembersStrip = () => {
  const { t } = useTranslation();
  const [members, setMembers] = useState<Member[]>([]);
  const { data: publicStats } = usePublicStats();
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: "600px 0px" });

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase
          .from("public_profiles")
          .select("id, first_name, city, avatar_url")
          .not("first_name", "is", null)
          .not("city", "is", null)
          .not("avatar_url", "is", null)
          .neq("avatar_url", "")
          .order("created_at", { ascending: false })
          .limit(40);

        if (!cancelled && data) {
          // Échantillon pseudo-aléatoire stable côté client (rotation par jour)
          const day = new Date().getDate();
          const shuffled = [...data].sort(
            (a, b) =>
              (((a.id ?? "").charCodeAt(0) + day) % 53) -
              (((b.id ?? "").charCodeAt(0) + day) % 53)
          );
          setMembers(shuffled.slice(0, STRIP_SIZE) as Member[]);
        }
      } catch {
        /* fallback silencieux : pas d'avatars */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inView]);

  // Même source que le hero : total_inscrits via usePublicStats.
  // Aucune valeur de repli : si la donnée n'est pas disponible, le bloc n'est
  // pas rendu plutôt que d'afficher un compteur faux.
  const memberCount = publicStats?.total_inscrits ?? 0;
  // Le conteneur porteur du ref reste toujours monté, sinon l'observateur
  // n'aurait aucun noeud à observer et la requête ne partirait jamais.
  if (memberCount <= 0) return <div ref={ref} aria-hidden="true" />;

  return (
    <div ref={ref} className="mb-16 flex flex-col items-center gap-5">

      {members.length > 0 && (
        <ul className="flex -space-x-3" aria-label={t("landing.real_members.members_preview_aria")}>
          {members.map((m) => {
            // Certains membres saisissent leur nom complet dans le champ
            // prénom, seul le premier mot est affiché publiquement.
            const displayName = publicFirstName(m.first_name);
            return (
            <li key={m.id}>
              <Link
                to={`/gardiens/${m.id}`}
                title={m.city ? `${displayName} · ${m.city}` : displayName}
                className="block h-11 w-11 rounded-full overflow-hidden border-2 border-background ring-1 ring-border bg-muted hover:ring-primary/60 transition-all hover:z-10 hover:scale-110"
              >
                <img
                  src={avatarImageUrl(m.avatar_url, 44)}
                  alt={
                    m.city
                      ? t("landing.real_members.member_alt_with_city", { name: displayName, city: m.city })
                      : t("landing.real_members.member_alt_default", { name: displayName })
                  }
                  className="h-full w-full object-cover"
                  loading="lazy"
                  width={44}
                  height={44}
                />
              </Link>
            </li>
            );
          })}
        </ul>
      )}
      <p className="font-body text-sm text-foreground/70 text-center max-w-xl">
        <span className="font-semibold text-foreground">
          {t("landing.real_members.members_count", { count: memberCount })}
        </span>
        {t("landing.real_members.members_suffix")}
      </p>
    </div>
  );
};

export default RealMembersStrip;
