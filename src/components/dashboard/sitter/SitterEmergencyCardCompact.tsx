import { Link } from "@/lib/router-compat";
import { LINK, Row } from "@/components/settings/kit";

/**
 * Version 1-ligne du SitterEmergencyCard pour le bas du dashboard.
 *
 * Trois états :
 *  - Profil d'urgence actif : rappel avec lien vers les réglages.
 *  - Éligible (≥ 5 gardes réalisées ET note moyenne ≥ 4,7/5) :
 *    invitation à activer le statut.
 *  - Non éligible : état verrouillé factuel, sans CTA d'activation,
 *    qui indique la condition restante à débloquer.
 */

/** Seuil de note minimale du statut Gardien d'urgence (règle produit unique). */
export const EMERGENCY_MIN_RATING = 4.7;
/** Seuil de gardes réalisées pour ouvrir l'éligibilité. */
export const EMERGENCY_MIN_COMPLETED = 5;

interface Props {
  hasEmergencyProfile: boolean;
  completedSits?: number;
  avgRating?: number;
  reviewsCount?: number;
}

const SitterEmergencyCardCompact = ({
  hasEmergencyProfile,
  completedSits = 0,
  avgRating = 0,
  reviewsCount = 0,
}: Props) => {
  const link = (label: string) => <Link to="/gardien-urgence" className={LINK}>{label}</Link>;
  if (hasEmergencyProfile) {
    return <Row name="Profil d'urgence actif" hint="Vous êtes prévenu en cas de garde de dernière minute." action={link("Voir")} />;
  }

  const meetsCompleted = completedSits >= EMERGENCY_MIN_COMPLETED;
  const meetsRating = reviewsCount > 0 && avgRating >= EMERGENCY_MIN_RATING;
  if (meetsCompleted && meetsRating) {
    return <Row name="Devenez gardien d'urgence" hint="Vous remplissez les conditions." action={link("Voir")} />;
  }

  const remaining = Math.max(0, EMERGENCY_MIN_COMPLETED - completedSits);
  const conditionText = !meetsCompleted
    ? remaining === EMERGENCY_MIN_COMPLETED
      ? "Se débloque après 5 gardes réalisées."
      : `Se débloque après ${remaining} garde${remaining > 1 ? "s" : ""} de plus (5 au total).`
    : `Se débloque avec une note moyenne d'au moins ${EMERGENCY_MIN_RATING.toString().replace(".", ",")}/5.`;
  return <Row name="Votre accès" hint={conditionText} action={link("En savoir plus")} />;
};

export default SitterEmergencyCardCompact;
