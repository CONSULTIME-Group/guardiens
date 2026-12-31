/**
 * Lot PHOTO11 (31/12/2026), demande de Jérémie : sur un brouillon, voir d'un coup d'oeil si les photos
 * arrêtent quelqu'un. Trois réponses : elles bloquent, elles manquent parmi d'autres choses, elles ne bloquent rien.
 */
import { coverProblem, isCoverDrawing } from "@/lib/cover";
import { isHomePhoto } from "@/lib/homePhotoNames";
import { parisDate } from "@/lib/calendarDate";

/** `refused` : les photos que l'écran de couverture refusera. */
export interface OwnerPhotos { total: number; home: number; unseen: number; refused?: string[] }
export interface CoverTrace { at: string; kind: "refusee" | "fermee"; reason: string | null }
export type DraftPhotoState = "bloque" | "manque" | "ok";
export interface DraftPhotoVerdict { state: DraftPhotoState; text: string }

const REASON: Record<string, string> = {
  personne: "elle montre une personne", hors_sujet: "la maison ne s'y voit pas", faible: "sa qualité est trop faible",
  sans_maison: "aucune photo ne montre la maison", sans_photo: "aucune photo",
};

/** `others` : ce qui manque au brouillon en dehors de la photo. */
export function draftPhotoVerdict(input: {
  photos: OwnerPhotos | undefined; cover: string | null | undefined; missesPhoto: boolean; others: number; trace: CoverTrace | undefined;
}): DraftPhotoVerdict {
  const { photos, cover, missesPhoto, others, trace } = input;
  const total = photos?.total ?? 0;
  if (isCoverDrawing(cover)) return { state: "ok", text: "Dessin en attendant sa photo : les photos ne bloquent rien" };
  if (trace) {
    const day = parisDate(trace.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    const why = trace.reason && REASON[trace.reason] ? ` (${REASON[trace.reason]})` : "";
    return { state: "bloque", text: `Arrêté par la photo le ${day}${why}` };
  }
  if (missesPhoto) return others === 0 ? { state: "bloque", text: "Il ne manque que la photo" } : { state: "manque", text: "Aucune photo, et d'autres choses à compléter" };
  if (total === 0) return { state: "ok", text: "Photo de couverture en place" };
  const count = `${total} photo${total > 1 ? "s" : ""}`;
  const refused = photos!.refused ?? [];
  if (cover && refused.includes(cover)) {
    const next = refused.length < total ? "il devra en choisir une autre, déjà dans sa galerie" : "un dessin lui sera proposé pour publier";
    return { state: "ok", text: `${count}, couverture trop faible : ${next}` };
  }
  const seen = photos!.home > 0 ? ", la maison se voit" : photos!.unseen === total ? "" : ", la maison ne se voit pas encore";
  return { state: "ok", text: `${count}${seen} : elles ne bloquent rien` };
}

/** Photos des propriétaires et dernier arrêt sur l'écran de couverture. Un arrêt suivi d'un choix ou d'un dessin est levé. */
export async function loadDraftPhotos(supabase: any, drafts: Array<{ id: string; user_id?: string | null }>): Promise<{ photos: Map<string, OwnerPhotos>; traces: Map<string, CoverTrace> }> {
  const photos = new Map<string, OwnerPhotos>(); const traces = new Map<string, CoverTrace>();
  const owners = [...new Set(drafts.map((d) => d.user_id).filter(Boolean))] as string[];
  if (!owners.length) return { photos, traces };
  for (let i = 0; i < owners.length; i += 150) {
    const ids = owners.slice(i, i + 150);
    const [gallery, events, notes] = await Promise.all([
      supabase.from("owner_gallery").select("user_id, photo_url, caption, shows").in("user_id", ids).limit(3000),
      supabase.from("analytics_events").select("user_id, event_type, created_at, metadata").in("user_id", ids)
        .in("event_type", ["sit_cover_refused", "sit_cover_closed", "sit_cover_chosen", "sit_cover_drawing"]).order("created_at", { ascending: true }).limit(2000),
      supabase.from("owner_gallery_insights").select("photo_url, score").in("user_id", ids).limit(3000),
    ]);
    if (gallery.error) throw gallery.error;
    if (events.error) throw events.error;
    // Notes illisibles : la phrase se passe d'elles, le reste de l'écran tient.
    if (notes.error) console.warn("[brouillons] notes des photos non lues", notes.error);
    const scores = new Map<string, number | null>((notes.data ?? []).map((n: any) => [n.photo_url, n.score]));
    for (const g of gallery.data ?? []) {
      const p = photos.get(g.user_id) ?? { total: 0, home: 0, unseen: 0, refused: [] };
      p.total += 1; if (isHomePhoto(g)) p.home += 1; if (!g.shows) p.unseen += 1;
      if (coverProblem({ shows: g.shows ?? null, score: scores.get(g.photo_url) ?? null })) p.refused!.push(g.photo_url);
      photos.set(g.user_id, p);
    }
    for (const e of events.data ?? []) {
      const sit = e.metadata?.sit_id as string | undefined;
      if (!sit) continue;
      if (e.event_type === "sit_cover_refused") traces.set(sit, { at: e.created_at, kind: "refusee", reason: e.metadata?.reason ?? null });
      else if (e.event_type === "sit_cover_closed") { const t = traces.get(sit); if (t) traces.set(sit, { ...t, at: e.created_at, kind: "fermee" }); }
      else traces.delete(sit);
    }
  }
  return { photos, traces };
}
