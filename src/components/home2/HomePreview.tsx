/**
 * Lot TDB2e (26/12/2026) : l'admin parcourt les situations du nouvel accueil avec des exemples.
 * Les vrais écrans sont montrés, posés sur un cache à part. Rien ne part et rien ne s'écrit : chaque lien
 * dit où il mène, et tout bouton qui agirait est retenu avant d'atteindre l'écran.
 */
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { PREVIEW_ID, PREVIEW_PHOTOS, SCENES, plusDays, previewAround, previewIdea, previewSignals, previewSits, sceneData, sceneOf, type SceneKey } from "@/lib/homePreviewScenes";
import { membersAroundKey } from "@/hooks/useMembersAround";
import { perronIdeaKey } from "@/hooks/usePerronIdea";
import SitterHomeV2, { profileGaps } from "./SitterHomeV2";
import OwnerHomeV2, { type OwnerHomeV2Props } from "./OwnerHomeV2";

/** Boutons laissés libres : ouvrir « J'ai besoin de temps », choisir un jour, fermer. Tout le reste est retenu. */
export function previewAllows(button: HTMLElement): boolean {
  if (button.dataset.testid === "home2-time" || button.dataset.testid === "home2-insurance") return true;
  // Lot ASSUR2 : le panneau de l'assurance copie un texte, il n'écrit rien.
  if (button.closest('[data-testid="insurance-sheet"]')) return true;
  if (!button.closest('[data-testid="time-sheet"]')) return false;
  return button.hasAttribute("aria-pressed") || /^(fermer|close)$/i.test((button.textContent ?? "").trim());
}

export function guardPreviewClick(e: MouseEvent): void {
  const el = (e.target as HTMLElement | null)?.closest?.("a, button") as HTMLElement | null;
  if (!el || (el.tagName === "BUTTON" && previewAllows(el))) return;
  e.preventDefault();
  e.stopPropagation();
  const to = el.getAttribute("href");
  toast(to ? `Aperçu : ce lien mène à ${to}` : "Aperçu : ce bouton agit pour de vrai chez un membre, ici rien ne part.");
}

const candidate = (i: number, name: string, km: number, sits: number, daysAgo: number, message: string, today: string, status = "pending") => ({
  app: { id: `apercu-c${i}`, status, sitter_id: `apercu-g${i}`, sit_id: PREVIEW_ID, created_at: `${plusDays(today, -daysAgo)}T09:00:00Z`, message, sit: { title: "", start_date: plusDays(today, 14), end_date: plusDays(today, 25) } },
  name, km, info: { first_name: name, completed_sits_count: sits, avatar_url: null }, affinity: null,
});

function ownerProps(key: SceneKey, today: string): Pick<OwnerHomeV2Props, "candidates" | "activeSit"> {
  const three = [candidate(1, "Nadia", 12, 4, 8, "J'ai grandi avec des chats, je peux venir la veille.", today), candidate(2, "Rania", 140, 6, 2, "Je travaille à distance, vos chats auront de la compagnie.", today), candidate(3, "Karim", 7, 0, 1, "J'habite à côté, je connais bien les environs.", today)];
  const candidates = key === "candidats" ? three : key === "echange" ? [candidate(1, "Nadia", 12, 4, 3, "J'ai grandi avec des chats, je peux venir la veille.", today, "discussing")] : [];
  const activeSit = key === "en_ligne" ? { id: PREVIEW_ID, title: "Garde", status: "published", start_date: plusDays(today, 14), end_date: plusDays(today, 25), published_at: plusDays(today, -3), city: "Annecy" } : null;
  return { candidates, activeSit } as unknown as Pick<OwnerHomeV2Props, "candidates" | "activeSit">;
}

function Scene({ scene, desktop, today }: { scene: SceneKey; desktop: boolean; today: string }) {
  const { user } = useAuth();
  const app = useQueryClient();
  const id = user?.id ?? "";
  const data = useMemo(() => sceneData(scene, today), [scene, today]);
  const client = useMemo(() => {
    const c = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    // Les réglages communs (jeu ouvert, barème, sorties) viennent du vrai cache.
    for (const q of app.getQueryCache().getAll()) if (q.state.data !== undefined) c.setQueryData(q.queryKey, q.state.data, { updatedAt: Date.now() });
    // Datées de vingt jours plus tard (au-delà, le minuteur du cache déborde) : ces lectures ne repartent jamais chercher le vrai compte.
    const put = (key: unknown[], value: unknown) => c.setQueryData(key, value, { updatedAt: Date.now() + 20 * 86_400_000 });
    put(["keys-my-grade", id], data.grade);
    put(["keys-my-quests", id], data.quests);
    put(["my-profile", id], { data: { ...data.profile, first_name: "Camille" }, error: null });
    const signals = Object.fromEntries(previewSignals.map((s) => [s.sit_id, s]));
    const sits = previewSits(today).map((s) => s.id);
    for (const ids of [sits, sits.slice(1), sits.slice(0, 2), sits.slice(2), [PREVIEW_ID]]) put(["home-sit-signals", [...ids].sort().join(",")], signals);
    put([...perronIdeaKey(id)], previewIdea(today));
    for (const sitters of [true, false]) put([...membersAroundKey(id, sitters)], previewAround);
    try { localStorage.removeItem(`guardiens_key2_seen:${id}`); } catch { /* stockage indisponible */ }
    return c;
  }, [app, data, id, today]);
  const space = sceneOf(scene)!.space;
  const near = [["Nadia", 12, 4], ["Rania", 14, 6], ["Karim", 17, 0]].map(([first_name, distance_km, completed_sits_count], i) => ({ id: `apercu-g${i}`, first_name, distance_km, completed_sits_count, avatar_url: null, affinity_input: null })) as unknown as OwnerHomeV2Props["nearby"];
  return (
    <QueryClientProvider client={client}>
      <div onClickCapture={guardPreviewClick} data-testid="home-preview-scene" data-scene={scene}>
        {space === "sitter" ? (
          <SitterHomeV2 preview firstName="Camille" desktop={desktop} today={today} loading={false} sits={previewSits(today, scene === "loin")} appliedSitIds={[]} openCount={24}
            pending={scene === "postule" ? { sitId: PREVIEW_ID, ownerFirstName: "Claire", created_at: plusDays(today, -5), viewed_at: plusDays(today, -4), city: "Mirepoix", start_date: plusDays(today, 22), end_date: plusDays(today, 37), photo: PREVIEW_PHOTOS.lac } : null}
            gaps={profileGaps(scene === "profil" ? { hasAvatar: false, hasBio: false, hasPostalCode: true } : { hasAvatar: true, hasBio: true, hasPostalCode: true })} review={data.review} />
        ) : (
          <OwnerHomeV2 preview userId={PREVIEW_ID} desktop={desktop} today={today} city="Annecy" me={null} photo={PREVIEW_PHOTOS.lac} photoCount={1} petNames={["Caramel", "Noisette"]} petSpecies={["cat", "cat"]}
            draftId={null} republish={null} nearby={near} onPick={() => undefined} review={data.review} {...ownerProps(scene, today)} />
        )}
      </div>
    </QueryClientProvider>
  );
}

export default function HomePreview({ desktop, today, children }: { desktop: boolean; today: string; children: ReactNode }) {
  const [scene, setScene] = useState<SceneKey | null>(null);
  return (
    <>
      <div className="mx-auto w-full max-w-[1136px] px-4 pt-3 sm:px-5 lg:px-8">
        <label className="flex flex-col gap-1 rounded-[14px] border border-dashed border-[#A89A85] bg-card px-3.5 py-2.5 text-[15px] sm:flex-row sm:items-center sm:gap-3">
          <span className="shrink-0 font-semibold">Aperçu, visible des admins</span>
          <select value={scene ?? ""} onChange={(e) => setScene(sceneOf(e.target.value)?.key ?? null)} data-testid="home-preview-select" className="min-h-[44px] w-full rounded-[10px] border border-border bg-background px-2 text-[16px]">
            <option value="">Mon vrai accueil</option>
            {(["sitter", "owner"] as const).map((sp) => (
              <optgroup key={sp} label={sp === "sitter" ? "Gardien" : "Propriétaire"}>
                {SCENES.filter((s) => s.space === sp).map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      {scene ? <Scene key={scene} scene={scene} desktop={desktop} today={today} /> : children}
    </>
  );
}
