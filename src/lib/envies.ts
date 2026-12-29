/**
 * Lot ENV1 : textes et liens de la page /envies, sans connexion. Les choix et
 * leurs libellés vivent dans supabase/functions/_shared/envies.ts, partagés
 * avec l'email.
 */
import type { Envie } from "../../supabase/functions/_shared/envies.ts";
import { ENVIES } from "../../supabase/functions/_shared/envies.ts";
import { AIDE_HREF } from "@/lib/depEntraide";

export * from "../../supabase/functions/_shared/envies.ts";

export interface EnviesResult {
  state: "open" | "saved" | "empty" | "invalid" | "error";
  first_name?: string | null;
  city?: string | null;
  envies?: string[];
  word?: string | null;
  outing_near?: boolean;
  outing_alert?: boolean;
}

export interface NextStep {
  text: string;
  /** La seule action peinte de l'écran. */
  main: { to: string; label: string };
  other?: { to: string; label: string };
  /** Alerte « nouvelle sortie » : déjà active, ou à rallumer. */
  alert?: { text: string; link?: { to: string; label: string } };
}

/** Le geste proposé après la réponse, un par envie. */
export function nextStepFor(envie: Envie, r: Pick<EnviesResult, "city" | "outing_near" | "outing_alert">): NextStep {
  const place = r.city?.trim() ? `près de ${r.city.trim()}` : "près de chez vous";
  switch (envie) {
    case "sortie":
      return {
        text: r.outing_near
          ? `Une sortie se prépare ${place}. Vous pouvez la rejoindre, ou proposer la vôtre.`
          : "Une partie de cartes, une balade : il suffit d'une date et d'un lieu. Et si vous proposiez la première ?",
        main: r.outing_near ? { to: "/sorties", label: "Voir les sorties" } : { to: "/sorties/proposer", label: "Proposer une sortie" },
        other: r.outing_near ? { to: "/sorties/proposer", label: "Proposer une sortie" } : undefined,
        alert: r.outing_alert === false
          ? { text: "Vos alertes de sorties sont coupées.", link: { to: "/sorties/alertes", label: "Les rallumer" } }
          : { text: `Vous préférez rejoindre ? Nous vous écrivons quand une sortie se prépare ${place}.` },
      };
    case "coup":
      return {
        text: "Un potager à arroser, des courses, un trajet : dites ce dont vous avez besoin, ou ce que vous aimez faire pour les autres.",
        main: { to: "/petites-missions/creer", label: "Demander un coup de main" },
        other: { to: AIDE_HREF, label: "Proposer mon aide" },
      };
    case "projet":
      return {
        text: "Des chantiers participatifs et des associations cherchent des bras et des idées.",
        main: { to: "/projets", label: "Voir les projets" },
        other: { to: "/associations", label: "Voir les associations" },
      };
    case "garde":
      return {
        text: "Vous partez ? Préparez votre annonce, vous choisissez votre gardien. Vous aimez garder ? Regardez les maisons qui cherchent quelqu'un.",
        main: { to: "/sits/create", label: "Préparer mon annonce" },
        other: { to: "/annonces", label: "Voir les gardes ouvertes" },
      };
  }
}

/** L'envie cliquée dans l'email d'abord, sinon la première choisie. */
export const leadEnvie = (chosen: readonly Envie[], clicked: Envie | null): Envie =>
  clicked && chosen.includes(clicked) ? clicked : ENVIES.find((e) => chosen.includes(e)) ?? "sortie";
