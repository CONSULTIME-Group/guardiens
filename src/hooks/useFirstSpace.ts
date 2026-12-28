/**
 * Lot TDB1 : applique pickFirstSpace une fois par visite (onglet), aux comptes
 * « les deux » seulement. Un choix fait à la main pendant la visite reste.
 * Lectures partagées avec les pastilles du menu : aucune de plus.
 */
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchApplicationsOnMySits, fetchMyApplicationsIndex, fetchMySitsFull } from "@/lib/dashboardShared";
import { fetchMyProfile } from "@/lib/myProfile";
import { localTodayIso } from "@/lib/localDate";
import { pickFirstSpace } from "@/lib/firstSpace";
import { FIRST_SPACE_KEY } from "@/lib/roleSwitchSource";

const KEY = FIRST_SPACE_KEY;
/** Au-delà, l'accueil s'ouvre sur l'espace connu : jamais d'attente sans fin. */
export const FIRST_SPACE_MAX_MS = 2500;

const isSet = (id: string) => { try { return sessionStorage.getItem(KEY + id) === "1"; } catch { return true; } };
const mark = (id: string) => { try { sessionStorage.setItem(KEY + id, "1"); } catch { /* sans stockage : espace connu */ } };

export function useFirstSpace(): boolean {
  const { user, activeRole, switchRole } = useAuth();
  const id = user?.role === "both" ? user.id : null;
  const [doneFor, setDoneFor] = useState<string | null>(null);
  const ready = !id || doneFor === id || isSet(id);

  useEffect(() => {
    if (!id || isSet(id)) return;
    // Un lien qui demande un espace (?espace=) est un choix.
    if (new URLSearchParams(window.location.search).has("espace")) { mark(id); setDoneFor(id); return; }
    let over = false;
    const finish = () => { if (over) return; over = true; mark(id); setDoneFor(id); };
    const timer = window.setTimeout(finish, FIRST_SPACE_MAX_MS);
    Promise.all([fetchMySitsFull(id), fetchMyApplicationsIndex(id), fetchApplicationsOnMySits(id), fetchMyProfile(id)])
      .then(([sits, sent, received, profile]) => {
        if (over) return;
        const space = pickFirstSpace({
          today: localTodayIso(), sits, sent, received,
          intent: (profile.data as { arrival_intent?: string | null } | null)?.arrival_intent ?? null,
          fallback: activeRole === "sitter" ? "sitter" : "owner",
        });
        if (space !== activeRole) switchRole(space, "plus_presse");
      })
      .catch(() => { /* lecture en échec : espace connu */ })
      // Un tour après le changement d'espace : l'écran s'ouvre directement du bon côté, sans fondu.
      .finally(() => window.setTimeout(finish, 0));
    return () => { over = true; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return ready;
}
