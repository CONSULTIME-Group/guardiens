/**
 * Lot RCH13 (13/12/2026) : identité stable du profil de session.
 *
 * Au démarrage d'une session enregistrée, le profil est relu deux à trois
 * fois (INITIAL_SESSION, getSession, TOKEN_REFRESHED). Chaque lecture créait
 * un nouvel objet `user`, et une trentaine de composants dont l'effet dépend
 * de `user` relançaient leurs lectures, la fiche d'annonce repassant même en
 * chargement. Un profil identique garde le même objet.
 */
export function sameProfile<T>(a: T | null | undefined, b: T | null | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/** Le profil précédent quand rien n'a changé, sinon le nouveau. */
export function stableProfile<T>(prev: T | null | undefined, next: T): T {
  return prev && sameProfile(prev, next) ? prev : next;
}
