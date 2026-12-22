/** Lot BAL2 (22/12/2026) : lecture de l'onglet Balades (admin_walks_overview, migration 0246). */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { reportAdminReadError } from "@/lib/admin/readError";
import type { AdminWalkRow } from "@/lib/walks";

export const ADMIN_WALKS_KEY = ["admin-walks-overview"];
/** Au-delà, l'attente du membre est urgente (même seuil dans la Vue d'ensemble). */
export const WALK_URGENT_HOURS = 48;

export interface AdminPublishedWalk {
  id: string;
  kind: "chien" | "membre";
  name: string;
  city: string;
  guide_slug: string | null;
  slug: string | null;
  author_id: string;
  author_first_name: string | null;
  published_at: string | null;
  thanks_count: number;
}

export interface AdminWalksOverview {
  queue: AdminWalkRow[];
  published: AdminPublishedWalk[];
  counters: {
    opened: number; form_shown: number; sent: number; published: number;
    guides: number; guides_with_walk: number; dog_sits: number; dog_sits_with_walk: number;
  };
}

export const useAdminWalks = () =>
  useQuery({
    queryKey: ADMIN_WALKS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_walks_overview" as never);
      if (error) { reportAdminReadError("admin_walks_overview", error); throw error; }
      return data as unknown as AdminWalksOverview;
    },
    staleTime: 60_000,
    retry: 1,
  });

/** « Reçue aujourd'hui », « Reçue hier », « Attend depuis 3 jours ». */
export function walkWait(updatedAt: string, now: number = Date.now()): { label: string; urgent: boolean } {
  const hours = Math.max(0, (now - Date.parse(updatedAt)) / 3_600_000);
  const days = Math.floor(hours / 24);
  return { label: days === 0 ? "Reçue aujourd'hui" : days === 1 ? "Reçue hier" : `Attend depuis ${days} jours`, urgent: hours >= WALK_URGENT_HOURS };
}

export const toReview = (rows: AdminWalkRow[]) => rows.filter((w) => w.status === "en_relecture");
export const awaitingAuthor = (rows: AdminWalkRow[]) => rows.filter((w) => w.status === "a_corriger");

/** Ce que le contrôle automatique a retiré du texte à l'envoi. */
export const autoCheckLine = (w: Pick<AdminWalkRow, "auto_flags">): string =>
  w.auto_flags?.includes("coordonnees_retirees")
    ? "Un numéro, une adresse ou un lien a été retiré du texte, à relire"
    : "Texte sans numéro, sans adresse et sans lien";
