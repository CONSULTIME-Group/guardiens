/** Une connexion qui suit l'inscription d'au moins ce délai est une reconnexion. */
const RECONNECT_GAP_MS = 30 * 60 * 1000;
/** Session restée ouverte depuis l'inscription : retour un autre jour. */
const RETURN_VISIT_MS = 24 * 60 * 60 * 1000;

/**
 * Le membre revient : il s'est reconnecté après son inscription, ou son
 * compte a plus d'un jour (session restée ouverte). La visite de
 * l'inscription n'est jamais concernée.
 */
export function isReturningMember(
  account: { createdAt?: string | null; lastSignInAt?: string | null } | null | undefined,
  now: Date = new Date(),
): boolean {
  const created = account?.createdAt ? Date.parse(account.createdAt) : NaN;
  if (Number.isNaN(created)) return false;
  if (now.getTime() - created >= RETURN_VISIT_MS) return true;
  const lastSignIn = account?.lastSignInAt ? Date.parse(account.lastSignInAt) : NaN;
  return !Number.isNaN(lastSignIn) && lastSignIn - created >= RECONNECT_GAP_MS;
}
