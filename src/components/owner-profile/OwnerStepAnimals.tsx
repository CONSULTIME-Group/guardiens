import { useState, useRef, useEffect, useCallback } from "react";
import { uploadFailureMetadata } from "@/lib/uploadFailure";
import { avatarImageUrl, storageImageUrl } from "@/lib/storageImage";
import { petSpeciesLabel } from "@/lib/petLabels";
import { logger } from "@/lib/logger";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Camera, X } from "lucide-react";
import HintBubble from "../profile/HintBubble";
import BreedProfileCard from "../breeds/BreedProfileCard";
import BreedEditorialLink from "../breeds/BreedEditorialLink";
import BreedAutocompleteInput from "../breeds/BreedAutocompleteInput";
import { makePlainTextPasteHandler } from "@/lib/pastePlainText";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/react";
import { trackEvent } from "@/lib/analytics";
import { readFormDraft, writeFormDraft, clearFormDraft, listFormDraftKeys, getFormDraftSavedAt } from "@/lib/formDraft";
import DraftStatus, { type DraftState } from "@/components/shared/DraftStatus";
import type { Pet } from "@/hooks/useOwnerProfile";
import { useAlmaPetSuggestion } from "@/hooks/useAlmaPetSuggestion";

const SPECIES = [
  { value: "dog", label: "Chien" }, { value: "cat", label: "Chat" },
  { value: "horse", label: "Cheval" }, { value: "bird", label: "Oiseau" },
  { value: "rodent", label: "Rongeur" }, { value: "fish", label: "Poisson" },
  { value: "reptile", label: "Reptile" }, { value: "farm_animal", label: "Animal de ferme" },
  { value: "nac", label: "NAC" },
];
const ALONE = [
  { value: "never", label: "Jamais" }, { value: "2h", label: "Jusqu'à 2h" },
  { value: "6h", label: "Jusqu'à 6h" }, { value: "all_day", label: "Toute la journée" },
];
const WALK = [
  { value: "none", label: "Aucune" }, { value: "30min", label: "30 min" },
  { value: "1h", label: "1h" }, { value: "2h_plus", label: "2h+" },
];
const ACTIVITY = [
  { value: "calm", label: "Tranquille / canapé" },
  { value: "moderate", label: "Modéré / balades quotidiennes" },
  { value: "sportive", label: "Sportif / grandes randos" },
];

const emptyPet: Pet = {
  species: "dog", breed: "", name: "", age: null, photo_url: "",
  character: "", alone_duration: null, walk_duration: null,
  medication: "", food: "", special_needs: "", activity_level: null,
  owner_breed_note: "",
};

interface Props {
  pets: Pet[];
  onAddPet: (pet: Pet) => Promise<void>;
  onUpdatePet: (pet: Pet) => Promise<void>;
  onRemovePet: (id: string) => Promise<void>;
}

const DRAFT_PREFIX = "owner-pet:";
const draftKeyFor = (isNew: boolean, id?: string | null) => `${DRAFT_PREFIX}${isNew ? "new" : id ?? "new"}`;

const OwnerStepAnimals = ({ pets, onAddPet, onUpdatePet, onRemovePet }: Props) => {
  const suggestBreedGuide = useAlmaPetSuggestion();
  const { t } = useTranslation();
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [draftState, setDraftState] = useState<DraftState>("idle");
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFormRef = useRef<HTMLDivElement>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Reprise automatique d'une saisie interrompue (bascule d'onglet, rechargement complet).
  useEffect(() => {
    const keys = listFormDraftKeys(DRAFT_PREFIX);
    if (keys.length === 0) return;
    const stored = readFormDraft<{ isNew: boolean; pet: Pet }>(keys[0]);
    if (!stored?.pet) return;
    setEditingPet(stored.pet);
    setIsNew(stored.isNew);
    setDraftRestored(true);
    setDraftState("saved");
    setDraftSavedAt(getFormDraftSavedAt(keys[0]));
    setTimeout(() => editFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  }, []);

  // Sauvegarde locale au fil de la frappe, sans requête réseau.
  useEffect(() => {
    if (!editingPet) return;
    const key = draftKeyFor(isNew, editingPet.id);
    setDraftState("saving");
    const timer = setTimeout(() => {
      writeFormDraft(key, { isNew, pet: editingPet });
      setDraftSavedAt(Date.now());
      setDraftState("saved");
    }, 400);
    return () => clearTimeout(timer);
  }, [editingPet, isNew]);

  const discardDraft = useCallback((pet: Pet | null, wasNew: boolean) => {
    clearFormDraft(draftKeyFor(wasNew, pet?.id));
    listFormDraftKeys(DRAFT_PREFIX).forEach(clearFormDraft);
    setDraftRestored(false);
    setDraftState("idle");
    setDraftSavedAt(null);
  }, []);


  // Notes race : édition locale + debounce 700 ms → 1 UPDATE au lieu d'un par frappe.
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const noteTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  useEffect(() => () => {
    Object.values(noteTimers.current).forEach(clearTimeout);
  }, []);

  const handleNoteChange = useCallback((pet: Pet, note: string) => {
    if (!pet.id) return;
    setNoteDraft((prev) => ({ ...prev, [pet.id!]: note }));
    if (noteTimers.current[pet.id]) clearTimeout(noteTimers.current[pet.id]);
    noteTimers.current[pet.id] = setTimeout(async () => {
      try {
        await onUpdatePet({ ...pet, owner_breed_note: note });
      } catch (err) {
        logger.error("Owner pet note debounced update failed", { error: String(err) });
        toast.error("Échec de l'enregistrement de la note. Réessayez.");
      }
    }, 700);
  }, [onUpdatePet]);

  const compressImage = (file: File, maxWidth = 1200, quality = 0.8): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ratio = Math.min(maxWidth / img.width, 1);
          canvas.width = Math.max(1, Math.round(img.width * ratio));
          canvas.height = Math.max(1, Math.round(img.height * ratio));
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error("Compression failed"))),
            "image/jpeg",
            quality
          );
        };
        img.onerror = () => reject(new Error("Impossible de lire l'image"));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Erreur de lecture du fichier"));
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoUpload = async (file: File) => {
    if (!editingPet || !file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Seules les images sont acceptées");
      return;
    }
    setUploading(true);
    try {
      const authData = { user: (await supabase.auth.getSession()).data.session?.user ?? null }; // P1b : session locale
      const userId = authData.user?.id;

      if (!userId) {
        toast.error("Vous devez être connecté pour uploader une photo");
        return;
      }

      const uploadFile = await compressImage(file);
      const path = `${userId}/pets/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
      const { error } = await supabase.storage.from("property-photos").upload(path, uploadFile, { contentType: "image/jpeg" });
      if (error) {
        logger.error("Storage upload error", { error: String(error) });
        void trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, "upload", error) });
        toast.error(t("upload.photo_failed"));
      } else {
        const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
        setEditingPet({ ...editingPet, photo_url: urlData.publicUrl });
        toast.success("Photo ajoutée !");
      }
    } catch (err) {
      logger.error("Photo processing error", { err: String(err) });
      void trackEvent("pet_photo_upload_failed", { metadata: uploadFailureMetadata(file, "compress", err) });
      toast.error(t("upload.photo_failed"));
    }
    setUploading(false);
  };

  const startNew = () => {
    setEditingPet({ ...emptyPet });
    setIsNew(true);
  };

  const startEdit = (pet: Pet) => {
    setEditingPet({ ...pet });
    setIsNew(false);
    setTimeout(() => editFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const handleSave = async () => {
    if (!editingPet || !editingPet.name.trim()) return;
    setSaving(true);
    const wasNew = isNew;
    const pet = editingPet;
    try {
      if (wasNew) {
        await onAddPet(pet);
      } else {
        await onUpdatePet(pet);
      }
      discardDraft(pet, wasNew);
      setEditingPet(null);
      if (wasNew) {
        // Alma réagit à l'ajout, sans jamais bloquer l'enregistrement.
        void suggestBreedGuide({ name: pet.name, species: pet.species, breed: pet.breed });
      }
    } catch (err) {
      logger.error("Owner pet save failed", { error: String(err) });
      toast.error("Échec de l'enregistrement. Votre saisie est conservée, réessayez.");
    }
    setSaving(false);
  };

  // Libellé d'espèce : module unique petLabels, valeur inconnue masquée (jamais brute).

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold">Les animaux</h2>
      <HintBubble>Chaque animal a sa fiche. Plus vous êtes précis, plus le gardien sera préparé, et rassuré.</HintBubble>

      {pets.map(pet => {
        const isOpen = expandedId === pet.id;
        const detailId = `pet-detail-${pet.id}`;
        const speciesLabel = petSpeciesLabel(pet.species);
        const summary = `${pet.name}, ${speciesLabel}${pet.breed ? `, ${pet.breed}` : ""}`;
        return (
        <div key={pet.id} className="bg-muted/30 rounded-lg border border-border overflow-hidden">
          {/* Ligne repliée : nom, espèce, race, plus les actions de base
              (fiche race, modifier). Le dépliage ne sert qu'au détail :
              conseil de race complet, note personnelle, suppression. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
            <button type="button" onClick={() => setExpandedId(isOpen ? null : pet.id!)}
              aria-expanded={isOpen}
              aria-controls={detailId}
              aria-label={`${summary}. ${isOpen ? "Masquer le détail" : "Afficher le détail"}`}
              className="flex-1 min-w-[180px] flex items-center gap-3 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {pet.photo_url && <img src={avatarImageUrl(pet.photo_url, 48)} alt="" className="w-12 h-12 rounded-lg object-cover cursor-pointer hover:ring-2 ring-primary transition-all" onClick={(e) => { e.stopPropagation(); setLightboxUrl(pet.photo_url!); }} />}
              <div className="flex-1 min-w-0" aria-hidden="true">
                <span className="font-semibold">{pet.name}</span>
                <span className="text-sm text-muted-foreground ml-2">{speciesLabel}{pet.breed ? `, ${pet.breed}` : ""}</span>
              </div>
              {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
            </button>
            <div className="flex items-center gap-3 shrink-0">
              {pet.breed && <BreedEditorialLink species={pet.species} breed={pet.breed} label="Fiche race" />}
              <Button type="button" variant="outline" size="sm" onClick={() => startEdit(pet)}>
                <Pencil className="w-3 h-3 mr-1" /> Modifier
              </Button>
            </div>
          </div>
          {isOpen && (
            <div id={detailId} className="px-4 pb-4 space-y-3">
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => pet.id && onRemovePet(pet.id)}
                  className="text-destructive hover:text-destructive">
                  <Trash2 className="w-3 h-3 mr-1" /> Supprimer
                </Button>
              </div>
              {pet.breed && (
                <BreedProfileCard
                  species={pet.species}
                  breed={pet.breed}
                  ownerNote={pet.id && pet.id in noteDraft ? noteDraft[pet.id] : pet.owner_breed_note}
                  editable
                  onNoteChange={(note) => handleNoteChange(pet, note)}
                />
              )}
            </div>
          )}
        </div>
        );
      })}

      {editingPet ? (
        <div ref={editFormRef} className="bg-card rounded-lg border border-primary/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-lg font-semibold">{isNew ? "Nouvel animal" : `Modifier ${editingPet.name}`}</h3>
            <DraftStatus state={draftState} savedAt={draftSavedAt} />
          </div>
          {draftRestored && (
            <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2" role="status">
              Nous avons retrouvé votre saisie en cours et l'avons restaurée. Pensez à enregistrer.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Votre saisie est conservée sur cet appareil, vous pouvez quitter la page, la rafraîchir, coller un texte depuis un autre logiciel, puis revenir.
          </p>



          {/* Photo upload */}
          <div className="space-y-2">
            <Label>Photo</Label>
            <div className="flex items-center gap-4">
              {editingPet.photo_url ? (
                <img src={avatarImageUrl(editingPet.photo_url, 80)} alt="" className="w-20 h-20 rounded-xl object-cover border border-border cursor-pointer hover:ring-2 ring-primary transition-all" onClick={() => setLightboxUrl(editingPet.photo_url!)} />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center border border-dashed border-border">
                  <Camera className="w-6 h-6 text-muted-foreground" />
                </div>
              )}
              <div className="space-y-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-3 h-3 mr-1" />
                  {uploading ? "Upload..." : editingPet.photo_url ? "Changer la photo" : "Ajouter une photo"}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                />
                <p className="text-xs text-muted-foreground">Max 5 Mo</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Espèce</Label>
              <Select value={editingPet.species} onValueChange={v => setEditingPet({ ...editingPet, species: v })}>
                <SelectTrigger className="rounded-lg h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{SPECIES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Race</Label>
              <BreedAutocompleteInput
                species={editingPet.species}
                value={editingPet.breed}
                onChange={v => setEditingPet({ ...editingPet, breed: v })}
                onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, breed: v }))}
                className="rounded-lg h-10"
                maxLength={100}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input value={editingPet.name} onChange={e => setEditingPet({ ...editingPet, name: e.target.value })} onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, name: v }))} className="rounded-lg h-10" maxLength={50} />
            </div>
            <div className="space-y-2">
              <Label>Âge</Label>
              <Input type="number" value={editingPet.age ?? ""} onChange={e => setEditingPet({ ...editingPet, age: e.target.value ? Number(e.target.value) : null })} className="rounded-lg h-10" min={0} max={50} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Caractère</Label>
            <Input value={editingPet.character} onChange={e => setEditingPet({ ...editingPet, character: e.target.value })} onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, character: v }))}
              placeholder="Joueur, câlin, timide, indépendant..." className="rounded-lg h-10" maxLength={200} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Peut rester seul</Label>
              <Select value={editingPet.alone_duration ?? undefined} onValueChange={v => setEditingPet({ ...editingPet, alone_duration: v })}>
                <SelectTrigger className="rounded-lg h-10"><SelectValue placeholder="Non précisé" /></SelectTrigger>
                <SelectContent>{ALONE.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Balade quotidienne</Label>
              <Select value={editingPet.walk_duration ?? undefined} onValueChange={v => setEditingPet({ ...editingPet, walk_duration: v })}>
                <SelectTrigger className="rounded-lg h-10"><SelectValue placeholder="Non précisé" /></SelectTrigger>
                <SelectContent>{WALK.map(w => <SelectItem key={w.value} value={w.value}>{w.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Niveau d'activité</Label>
            <Select value={editingPet.activity_level ?? undefined} onValueChange={v => setEditingPet({ ...editingPet, activity_level: v })}>
              <SelectTrigger className="rounded-lg h-10"><SelectValue placeholder="Non précisé" /></SelectTrigger>
              <SelectContent>{ACTIVITY.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Médication</Label>
            <Input value={editingPet.medication} onChange={e => setEditingPet({ ...editingPet, medication: e.target.value })} onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, medication: v }))}
              placeholder="Aucune, ou détaillez la fréquence et le dosage" className="rounded-lg h-10" maxLength={500} />
          </div>

          <div className="space-y-2">
            <Label>Alimentation</Label>
            <Textarea value={editingPet.food} onChange={e => setEditingPet({ ...editingPet, food: e.target.value })} onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, food: v }))}
              placeholder="Type de nourriture, fréquence, quantité, habitudes" className="rounded-lg" maxLength={1000} />
          </div>

          <div className="space-y-2">
            <Label>Besoins spéciaux</Label>
            <Textarea value={editingPet.special_needs} onChange={e => setEditingPet({ ...editingPet, special_needs: e.target.value })} onPaste={makePlainTextPasteHandler(v => setEditingPet({ ...editingPet, special_needs: v }))}
              placeholder="Peurs, habitudes particulières, consignes spécifiques" className="rounded-lg" maxLength={1000} />
          </div>

          <div className="flex gap-2">
            <Button type="button" onClick={handleSave} disabled={saving || !editingPet.name.trim()}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
            <Button type="button" variant="outline" onClick={() => { discardDraft(editingPet, isNew); setEditingPet(null); }}>Annuler</Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" onClick={startNew} className="w-full">
          <Plus className="w-4 h-4 mr-2" /> Ajouter un animal
        </Button>
      )}

      {/* Lightbox */}
      <Dialog open={!!lightboxUrl} onOpenChange={() => setLightboxUrl(null)}>
        <DialogContent className="max-w-2xl p-2 bg-background/95 backdrop-blur">
          <DialogTitle className="sr-only">Photo de l'animal en plein écran</DialogTitle>
          <DialogDescription className="sr-only">Aperçu agrandi de la photo de l'animal.</DialogDescription>
          {lightboxUrl && (
            <img src={storageImageUrl(lightboxUrl, { width: 1200, height: 1200, resize: "contain" })} alt="Photo animal" className="w-full h-auto max-h-[80vh] object-contain rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OwnerStepAnimals;
