import { supabase } from "@/integrations/supabase/client";

export interface HomeSocialProof {
  proof_type: "avis" | "entraide";
  first_name: string;
  city: string;
  proof_text: string;
  happened_at: string;
}

export async function getHomeSocialProof(): Promise<HomeSocialProof[]> {
  const { data, error } = await supabase.rpc("home_social_proof");
  if (error) throw error;
  return (data ?? []) as HomeSocialProof[];
}

export const hasEnoughHomeSocialProof = (items: HomeSocialProof[]) => items.length >= 2;

/** Signes à partir desquels un avis raconte vraiment une garde. */
const TELLING_REVIEW = 200;

/** Lot HOME14 : trois avis, ceux qui racontent une garde d'abord, les plus récents en tête. */
export const homeReviews = (items: HomeSocialProof[]) =>
  [...items]
    .sort((a, b) =>
      Number(b.proof_text.length >= TELLING_REVIEW) - Number(a.proof_text.length >= TELLING_REVIEW)
      || Date.parse(b.happened_at) - Date.parse(a.happened_at))
    .slice(0, 3);
