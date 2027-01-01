/** Lot OUT4 : lectures et gestes communs aux pages de contenus. */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { refreshAdminBadges } from "@/hooks/useAdminBadges";
import { reportAdminReadError } from "@/lib/admin/readError";
import { KINDS, normalizeBoard, normalizeRows, type ContentKind, type ContentRow, type GuideRequest } from "@/lib/admin/contents";

export const CONTENTS_KEY = ["admin-contents"];

export function useContentRows(kind?: ContentKind, enabled = true) {
  return useQuery({
    queryKey: [...CONTENTS_KEY, "rows", kind ?? "all"],
    enabled,
    staleTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_content_list" as never, { p_kind: kind ?? null } as never);
      if (error) { reportAdminReadError(`Contenus : ${kind ? KINDS[kind].title : "recherche"}`, error); throw error; }
      return normalizeRows(data);
    },
  });
}

export function useContentsBoard() {
  return useQuery({
    queryKey: [...CONTENTS_KEY, "board"],
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_contents_board" as never);
      if (error) { reportAdminReadError("Contenus", error); throw error; }
      return normalizeBoard(data);
    },
  });
}

/** Refus lisible renvoyé par une fonction, sinon le message de repli. */
export async function functionError(error: unknown, fallback: string): Promise<string> {
  try {
    const body = await (error as { context?: Response })?.context?.clone().json();
    return typeof body?.error === "string" ? body.error : fallback;
  } catch { return fallback; }
}

export function useContentActions() {
  const client = useQueryClient();
  const refresh = () => { refreshAdminBadges(); return client.invalidateQueries({ queryKey: CONTENTS_KEY }); };

  const setVisible = async (row: ContentRow, visible: boolean) => {
    const values = row.kind === "associations" ? { status: visible ? "published" : "draft" } : { published: visible };
    const { data, error } = await (supabase.from(KINDS[row.kind].table as never) as any).update(values).eq("id", row.id).select("id");
    if (error || !data?.length) { toast.error(visible ? "La page n'a pas pu être remise en ligne." : "La page n'a pas pu être masquée."); return false; }
    const { ok } = await logAdminAction({ action: visible ? "content_publish" : "content_unpublish", targetType: KINDS[row.kind].table, targetId: row.id, metadata: { title: row.label } });
    const done = visible ? `${row.label} est en ligne` : `${row.label} est hors du site`;
    if (ok) toast.success(done); else toast.warning(`${done}, journal à compléter.`);
    await refresh();
    return true;
  };

  const createGuide = async (input: { city: string; postalCode?: string; country: string; latitude?: number | null; longitude?: number | null }) => {
    const { data, error } = await supabase.functions.invoke("generate-city-guide", {
      body: { city: input.city.trim(), postal_code: input.postalCode?.trim() || undefined, country: input.country, latitude: input.latitude ?? undefined, longitude: input.longitude ?? undefined },
    });
    if (error) { toast.error(await functionError(error, "Le guide n'a pas pu être créé.")); return false; }
    toast.success(`Guide de ${data?.city ?? input.city} lancé : il attend la relecture du matin avant d'être en ligne.`);
    await refresh();
    return true;
  };

  const dismissGuide = async (g: GuideRequest) => {
    const { error } = await (supabase.from("guide_requests" as never) as any).update({ status: "dismissed" }).eq("id", g.id);
    if (error) { toast.error("La demande n'a pas pu être écartée."); return; }
    toast.success("Demande écartée");
    await refresh();
  };

  return { refresh, setVisible, createGuide, dismissGuide };
}
