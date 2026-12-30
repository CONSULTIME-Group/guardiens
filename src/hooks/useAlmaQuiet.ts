/** Lot ALM14 : le membre préfère venir voir Alma lui-même (« Silencieuse », ou l'ancien « Masquer Alma »). */
import { useAuth } from "@/contexts/AuthContext";
import { useMyProfile } from "@/lib/myProfile";

export function useAlmaQuiet(): { quiet: boolean; loading: boolean } {
  const { user } = useAuth();
  const { data, isLoading } = useMyProfile(user?.id);
  const p = data as { alma_hidden?: boolean | null; alma_frequency?: string | null } | null | undefined;
  return { quiet: p?.alma_hidden === true || p?.alma_frequency === "silent", loading: !!user?.id && isLoading };
}
