/**
 * Lot TAR3 (décision de Jérémie du 23/12/2026) : date plancher de la gratuité,
 * prolongeable. Une seule écriture pour /tarifs ; la FAQ (base) et Alma
 * (_shared/alma-system-prompt.ts) reprennent la même réponse, verrouillée par
 * src/__tests__/tar3/. Avant de changer la date : CGU v10, article 15.2
 * (préavis de 30 jours par email).
 */
export const FREE_AT_LEAST_UNTIL = "au moins jusqu'au 30 juin 2027";
export const FREE_FUTURE_QUESTION = "Guardiens restera-t-il gratuit ?";
export const FREE_FUTURE_ANSWER = `Guardiens est gratuit pour tous ${FREE_AT_LEAST_UNTIL}. Un jour, nous demanderons une contribution à la communauté : vous serez prévenus par email au moins 30 jours avant, et vous choisirez librement d'y souscrire.`;
