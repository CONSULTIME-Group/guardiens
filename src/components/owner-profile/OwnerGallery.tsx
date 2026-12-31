/**
 * Les photos du foyer (/owner-profile?section=gallery).
 * Lot PHOTO10 (31/12/2026) : les photos d'abord, déjà nommées par l'analyse. Toucher une photo change son nom.
 */
import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import { DndContext, closestCenter, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Link, useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { backfillOwnerGalleryDimensions } from "@/lib/backfillGalleryDimensions";
import { saveOrWarn } from "@/lib/checkedWrite";
import { compressImageFile } from "@/lib/compressImage";
import { nextCoverAfterRemoval, publishedCoverWarning, propertyPhotoStoragePath } from "@/lib/galleryPhotoRemoval";
import { FIRST_PHOTOS, GUEST_ROOM, photoName, showsBedroom, type PhotoChoice } from "@/lib/homePhotoNames";
import { analyzeHomePhoto } from "@/lib/homePhotos";
import { getImageDimensions } from "@/lib/imageDimensions";
import { storageImageUrl } from "@/lib/storageImage";
import { PHOTO_UNREADABLE_MESSAGE, PHOTO_UPLOAD_INTERRUPTED_MESSAGE, withImageType } from "@/lib/uploadOwnerGalleryPhoto";
import PhotoNom from "./PhotoNom";
import PhotoTips from "./PhotoTips";

const MAX_PHOTOS = 30;
const FRAME = "block w-full bg-card p-2 pb-1.5 text-left shadow-[0_2px_10px_rgba(60,45,25,.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 lg:p-2.5";
const TURN = ["-rotate-[1.2deg]", "rotate-[.9deg]", "rotate-[.7deg]", "-rotate-1", "-rotate-[.8deg]"];
const PICTURE = "block h-[150px] w-full object-cover sm:h-[190px] lg:h-[210px]";
const NAME = "font-heading text-[18px] font-semibold leading-[1.2] lg:text-[20px]";
const TEXT_LINK = "inline-flex min-h-11 items-center text-[17px] font-medium text-primary underline underline-offset-4";

interface GalleryPhoto {
  id: string;
  photo_url: string;
  caption: string | null;
  shows?: string | null;
  position: number;
  created_at: string;
}

function Tirage({ photo, index, naming, onOpen }: { photo: GalleryPhoto; index: number; naming: boolean; onOpen: () => void }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id });
  const name = photoName(photo);
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }} className="min-w-0">
      <button type="button" {...listeners} onClick={onOpen} aria-label={name ? `${name}, changer le nom` : `Photo ${index + 1}, à nommer`} className={`${FRAME} ${TURN[index % 5]} select-none [-webkit-touch-callout:none]`}>
        <img src={storageImageUrl(photo.photo_url, { width: 640, height: 480 })} alt="" loading={index < 4 ? undefined : "lazy"} width={640} height={480} draggable={false} className={PICTURE} />
        <span className="flex min-h-11 items-center gap-2 px-1 pt-1.5">
          <span className={`${NAME} min-w-0 flex-1 break-words ${name ? "text-foreground" : "text-[hsl(var(--accent-text,25_44%_39%))]"}`}>{name || (naming ? "Un instant" : "À nommer")}</span>
          <Pencil className="h-[18px] w-[18px] shrink-0 text-primary" aria-hidden="true" />
        </span>
      </button>
    </li>
  );
}

const Place = ({ choice, turn, onClick, disabled }: { choice: PhotoChoice; turn: string; onClick: () => void; disabled: boolean }) => (
  <li className="min-w-0">
    <button type="button" onClick={onClick} disabled={disabled} className={`${FRAME} ${turn}`}>
      <span className="grid h-[150px] place-items-center bg-[hsl(var(--hero-paper))] text-primary sm:h-[190px] lg:h-[210px]"><Plus className="h-9 w-9" aria-hidden="true" /></span>
      <span className="block px-1 pb-1 pt-2"><span className={`${NAME} block`}>{choice.label}</span><span className="block text-[16px] text-muted-foreground">Ajouter la photo</span></span>
    </button>
  </li>
);

const OwnerGallery = ({ petNames = [] }: { petNames?: string[] }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const fromSitId = searchParams.get("from")?.startsWith("sit:") ? searchParams.get("from")!.slice(4) : null;
  const fileRef = useRef<HTMLInputElement>(null);
  /** La place vide touchée : la photo choisie prend son nom. */
  const placeRef = useRef<PhotoChoice | null>(null);

  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [uploading, setUploading] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [naming, setNaming] = useState<string[]>([]);
  const [tips, setTips] = useState<Record<string, string>>({});
  const [openId, setOpenId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 8 } }),
  );

  const loadPhotos = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("owner_gallery")
      .select("*")
      .eq("user_id", user.id)
      .order("position", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) { setStatus((s) => (s === "ready" ? s : "failed")); return; }
    setPhotos((data as unknown as GalleryPhoto[]) || []);
    setStatus("ready");
  }, [user]);

  useEffect(() => { loadPhotos(); }, [loadPhotos]);

  // Revalidation silencieuse de l'indexation : mesure et persiste les dimensions
  // manquantes des photos historiques pour réactiver le filtre `isIndexable` SEO.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const updated = await backfillOwnerGalleryDimensions(user.id);
      if (!cancelled && updated > 0) loadPhotos();
    })();
    return () => { cancelled = true; };
  }, [user, loadPhotos]);

  /** L'analyse nomme la photo en base ; l'écran suit, sauf si le membre a choisi entre-temps. */
  const nameNewPhoto = async (userId: string, photo: GalleryPhoto) => {
    setNaming((l) => [...l, photo.id]);
    const res = await analyzeHomePhoto(userId, photo.photo_url);
    setNaming((l) => l.filter((x) => x !== photo.id));
    if (!res) return;
    if (res.tip) setTips((m) => ({ ...m, [photo.id]: res.tip! }));
    setPhotos((prev) => prev.map((p) => (p.id === photo.id && !p.shows && !p.caption ? { ...p, shows: res.room } : p)));
  };

  const uploadFiles = async (files: File[], place: PhotoChoice | null) => {
    if (!user || files.length === 0) return;
    const remaining = MAX_PHOTOS - photos.length;
    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      toast({ title: `${MAX_PHOTOS} photos au maximum`, description: remaining > 0 ? `Les ${remaining} premières sont ajoutées.` : "Enlevez-en une pour en ajouter une autre." });
    }
    setUploading(true);
    let position = Math.max(-1, ...photos.map((p) => p.position ?? 0)) + 1;
    let added = 0;
    for (const f of toUpload) {
      let compressed: File;
      try {
        compressed = await compressImageFile(withImageType(f), 5, 1200);
      } catch {
        toast({ variant: "destructive", title: "Photo illisible", description: PHOTO_UNREADABLE_MESSAGE });
        continue;
      }
      try {
        const dims = await getImageDimensions(compressed);
        const ext = (compressed.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${user.id}/owner-gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("property-photos").upload(path, compressed);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
        const { data: row, error: insertErr } = await supabase.from("owner_gallery").insert({
          user_id: user.id,
          photo_url: urlData.publicUrl,
          caption: place?.caption ?? "",
          category: "home_life",
          position,
          width: dims.width || null,
          height: dims.height || null,
          ...(place ? { shows: place.shows, seen_at: new Date().toISOString() } : {}),
        } as never).select("*").single();
        if (insertErr) throw insertErr;
        const photo = row as unknown as GalleryPhoto;
        setPhotos((prev) => [...prev, photo]);
        // Lot PHOTO1 : ce que montre la photo, relevé en arrière-plan.
        void nameNewPhoto(user.id, photo);
        position += 1;
        added += 1;
      } catch (e) {
        console.error("[OwnerGallery] envoi", e);
        toast({ variant: "destructive", title: "Photo non ajoutée", description: PHOTO_UPLOAD_INTERRUPTED_MESSAGE });
      }
    }
    setUploading(false);
    if (added > 0) window.dispatchEvent(new Event("owner-gallery:changed"));
  };

  const choosePhotos = (place: PhotoChoice | null) => {
    placeRef.current = place;
    const input = fileRef.current;
    if (!input) return;
    input.multiple = !place;
    input.click();
  };

  // Lot L2 : la base retire la photo du logement et remplace les couvertures
  // (logement et annonces) par la photo suivante. Avant de toucher la
  // couverture d'une annonce publiée, on le dit.
  const [pendingDelete, setPendingDelete] = useState<{ id: string; messages: string[] } | null>(null);

  const handleDelete = async (id: string) => {
    if (!user) return;
    const target = photos.find((p) => p.id === id);
    if (!target) return;
    const { data: covered } = await supabase
      .from("sits")
      .select("title")
      .eq("user_id", user.id)
      .eq("status", "published")
      .eq("cover_photo_url", target.photo_url);
    const rows = (covered as { title: string | null }[] | null) ?? [];
    if (rows.length > 0) {
      const hasNext = !!nextCoverAfterRemoval(photos, id);
      setPendingDelete({ id, messages: rows.map((r) => publishedCoverWarning(r.title ?? "", hasNext)) });
      return;
    }
    await performDelete(id);
  };

  const performDelete = async (id: string) => {
    const previous = photos;
    const target = photos.find((p) => p.id === id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    const { error } = await supabase.from("owner_gallery").delete().eq("id", id);
    if (error) {
      setPhotos(previous);
      toast({ variant: "destructive", title: "Photo toujours là", description: "La suppression a échoué. Réessayez." });
      return;
    }
    const path = propertyPhotoStoragePath(target?.photo_url);
    if (target?.photo_url && path) {
      // Fichier supprimé seulement si plus rien ne le référence (avatar, animal, autre annonce).
      const { data: stillUsed, error: refErr } = await supabase.rpc("owner_photo_still_referenced", { p_url: target.photo_url });
      if (!refErr && stillUsed === false) {
        await supabase.storage.from("property-photos").remove([path]);
      }
    }
    toast({ title: "Photo enlevée" });
    window.dispatchEvent(new Event("owner-gallery:changed"));
  };

  /** Le choix du membre : seen_at rempli, l'analyse n'y revient plus. */
  const rename = async (id: string, caption: string, shows?: string) => {
    const previous = photos;
    setOpenId(null);
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption, ...(shows ? { shows } : {}) } : p)));
    const ok = await saveOrWarn(
      supabase.from("owner_gallery").update({ caption, ...(shows ? { shows } : {}), seen_at: new Date().toISOString() } as never).eq("id", id),
      "photo-nom", "Le nom n'est pas enregistré. Réessayez.",
    );
    if (!ok) setPhotos(previous);
  };

  const saveOrder = async (ordered: GalleryPhoto[]) => {
    const previous = photos;
    const next = ordered.map((p, i) => ({ ...p, position: i }));
    setPhotos(next);
    const moved = next.filter((p) => previous.find((x) => x.id === p.id)?.position !== p.position);
    const results = await Promise.all(moved.map((p) => supabase.from("owner_gallery").update({ position: p.position }).eq("id", p.id)));
    if (results.some((r) => r.error)) {
      setPhotos(previous);
      toast({ variant: "destructive", title: "Ordre non enregistré", description: "Réessayez dans un instant." });
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = photos.findIndex((p) => p.id === active.id);
    const to = photos.findIndex((p) => p.id === over.id);
    if (from !== -1 && to !== -1) void saveOrder(arrayMove(photos, from, to));
  };

  if (status === "loading") return <p className="text-muted-foreground">Vos photos arrivent.</p>;
  if (status === "failed") return (
    <div role="alert">
      <p className="mb-3 text-[17px]">Vos photos n'ont pas pu être lues. Elles sont toujours là.</p>
      <Button variant="outline" onClick={() => { setStatus("loading"); void loadPhotos(); }}>Réessayer</Button>
    </div>
  );

  const canAddMore = photos.length < MAX_PHOTOS;
  const opened = photos.find((p) => p.id === openId) ?? null;
  const waiting = photos.filter((p) => !photoName(p) && !naming.includes(p.id)).length;
  const places = !canAddMore ? [] : photos.length === 0 ? FIRST_PHOTOS : photos.some(showsBedroom) ? [] : [GUEST_ROOM];

  return (
    <div
      data-photos-foyer
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDropping(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropping(false); }}
      onDrop={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault(); setDropping(false);
        void uploadFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")), null);
      }}
      className={dropping ? "rounded-xl outline-dashed outline-2 outline-offset-8 outline-primary" : ""}
    >
      {fromSitId && <Link to={`/sits/${fromSitId}/edit`} className={`${TEXT_LINK} mb-2 gap-2`}><ArrowLeft className="h-5 w-5" aria-hidden="true" />Retour à mon annonce</Link>}

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div>
          <h2 className="font-heading text-[36px] font-semibold leading-[1.08] lg:text-[46px]">Vos photos</h2>
          <p className="mt-2 text-[18px] leading-snug text-muted-foreground">Un gardien découvre d'abord votre maison ici.</p>
        </div>
        {canAddMore
          ? <Button size="lg" disabled={uploading} onClick={() => choosePhotos(null)}>{uploading ? "Envoi en cours" : "Ajouter des photos"}</Button>
          : <p className="text-[16px] text-muted-foreground">{MAX_PHOTOS} photos, votre album est complet.</p>}
      </div>
      <input
        ref={fileRef} type="file" accept="image/*" multiple className="hidden" aria-label="Choisir des photos"
        onChange={(e) => { const files = Array.from(e.target.files || []); e.target.value = ""; const place = placeRef.current; placeRef.current = null; void uploadFiles(files, place); }}
      />

      {photos.length > 0 && (
        <p aria-live="polite" className={`mt-5 text-[17px] leading-snug ${waiting > 0 ? "font-medium text-[hsl(var(--accent-text,25_44%_39%))]" : ""}`}>
          {waiting > 0
            ? waiting > 1 ? `${waiting} photos attendent leur nom. Touchez-les pour dire ce qu'elles montrent.` : "Une photo attend son nom. Touchez-la pour dire ce qu'elle montre."
            : "Vos pièces sont reconnues automatiquement. Touchez un nom pour le changer."}
        </p>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={photos.map((p) => p.id)} strategy={rectSortingStrategy}>
          <ul className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 lg:gap-x-6 lg:gap-y-7">
            {photos.map((p, i) => <Tirage key={p.id} photo={p} index={i} naming={naming.includes(p.id)} onOpen={() => setOpenId(p.id)} />)}
            {places.map((c, i) => <Place key={c.label} choice={c} turn={TURN[(photos.length + i) % 5]} disabled={uploading} onClick={() => choosePhotos(c)} />)}
          </ul>
        </SortableContext>
      </DndContext>

      <div className="mt-7 flex flex-wrap items-start gap-x-8">
        <PhotoTips className={TEXT_LINK} />
        {user && photos.length > 0 && <Link to={`/gardiens/${user.id}#chez`} className={TEXT_LINK}>Voir ma page publique</Link>}
      </div>
      {photos.length > 1 && <p className="mt-1 text-[16px] text-muted-foreground">Pour changer l'ordre, déplacez une photo : au téléphone, gardez le doigt dessus un instant.</p>}

      {opened && (
        <PhotoNom
          key={opened.id} photo={opened} tip={tips[opened.id]} petNames={petNames} first={photos[0]?.id === opened.id}
          onChoose={(c) => void rename(opened.id, c.caption, c.shows)} onWords={(w) => void rename(opened.id, w)}
          onFirst={() => { setOpenId(null); void saveOrder([opened, ...photos.filter((p) => p.id !== opened.id)]); }}
          onRemove={() => { setOpenId(null); void handleDelete(opened.id); }} onClose={() => setOpenId(null)}
        />
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => { if (!o) setPendingDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette photo ?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                {pendingDelete?.messages.map((m) => <p key={m}>{m}</p>)}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { const id = pendingDelete?.id; setPendingDelete(null); if (id) performDelete(id); }}
            >
              Supprimer la photo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default OwnerGallery;
