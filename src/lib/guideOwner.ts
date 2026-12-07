import { cityAt } from "@/lib/cityGrammar";
import { pilotProofLine } from "@/data/cityPilotV2";

/**
 * Lot GFMT1 : titre du bloc propriétaire des guides refondus. Même phrase que
 * la preuve des pages villes v2 ; sans gardien connu, une invitation à publier.
 */
export function guideOwnerTitle(city: string, residents: number, nearby: number): string {
  return pilotProofLine(city, residents, nearby) ?? `Publiez votre garde ${cityAt(city)}`;
}
