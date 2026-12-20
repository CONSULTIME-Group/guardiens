import { useAuth } from "@/contexts/AuthContext";
import { useHydrated } from "@/lib/ssr/sink";

export type ShellMode = "app" | "public" | "pending";

/**
 * Source de vérité unique pour choisir la coquille d'une page de contenu.
 *
 * "public"  : visiteur (aucun token détecté) ou vérification terminée sans
 *             session exploitable (token périmé, profil introuvable). Rendu
 *             visiteur strictement inchangé, dès le premier paint.
 * "app"     : session vérifiée et profil chargé, la coquille authentifiée peut
 *             être montée sans nom vide ni rôle neutre.
 * "pending" : un token persistant a été détecté (initialisation paresseuse),
 *             la vérification est en cours. On ne monte ni l'une ni l'autre,
 *             donc aucune permutation de coquille visible.
 */
export const useShellMode = (): ShellMode => {
  const { hasSession, authChecked, loading, user, authTimeout } = useAuth();
  // Lot SSR-B : le serveur rend toujours la coquille visiteur (il ne connait pas la session,
  // rangee dans le navigateur). Le premier rendu du navigateur doit etre le meme, sinon
  // l'hydratation echoue pour tout membre qui ouvre une page publique. La vraie coquille
  // arrive au rendu suivant ; entre-temps la page est masquee pour un membre (MEMBER_BOOT).
  const hydrated = useHydrated();
  if (!hydrated) return "public";

  if (user && hasSession) return "app";
  // Un délai d'authentification ne doit jamais masquer une page publique :
  // on retombe sur la coquille visiteur plutôt que sur l'écran d'erreur.
  if (authTimeout) return "public";
  if (!hasSession && !authChecked) return "public";
  if (authChecked && !hasSession) return "public";
  // Session annoncée mais profil absent une fois le chargement terminé :
  // repli explicite sur la page publique plutôt qu'une coquille vide.
  if (authChecked && !loading && !user) return "public";
  return "pending";
};
