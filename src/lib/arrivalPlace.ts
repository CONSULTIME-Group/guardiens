/** Écritures du prénom et du lieu, communes aux deux accueils (P1 et lot ACC1). */
import { departmentCodeFromPostal } from "@/lib/postalDepartment";
import type { ArrivalIntent } from "@/lib/arrival";

export interface P1Input { userId: string; firstName: string; postalCode: string; city: string; country: string; type: string; hasProperty: boolean; /** Lot ONB1 : posé seulement si le profil n'en a pas. */ arrivalIntent?: ArrivalIntent | null }

/** Écritures de P1, pures et testables. */
export function buildP1Writes(i: P1Input) {
  const country = i.country || "FR";
  const profile: Record<string, unknown> = {
    first_name: i.firstName.trim(),
    postal_code: i.postalCode.trim(),
    city: i.city.trim(),
    country,
    onboarding_minimal_completed: true,
  };
  if (i.arrivalIntent) profile.arrival_intent = i.arrivalIntent;
  if (country === "FR") profile.departement_code = departmentCodeFromPostal(i.postalCode);
  const property = i.hasProperty ? null : {
    user_id: i.userId, type: i.type, environment: null, rooms_count: null, bedrooms_count: null,
  };
  return { profile, property };
}
