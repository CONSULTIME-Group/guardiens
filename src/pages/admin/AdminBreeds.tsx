/**
 * Lot OUT4 : fiches de race, sur le modèle commun des contenus. Une fiche existante
 * ne se réécrit plus d'un clic : seule une race sans fiche peut être générée.
 */
import { useState } from "react";
import { ImageDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { ContentMenuItem, ContentTable, PANEL } from "@/components/admin/contents/ContentTable";
import { DecisionLine, PILL } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { functionError, useContentActions } from "@/hooks/useContents";
import { useMissingBreeds } from "@/hooks/useMissingBreeds";
import { logAdminAction } from "@/lib/admin/adminJournal";
import { capital, type ContentRow } from "@/lib/admin/contents";
import { findDuplicateFiche, invalidBreedMessage, isPlausibleBreedInput, validateGenerationInput } from "@/lib/adminBreedGeneration";
import { PET_SPECIES_LABELS } from "@/lib/petLabels";
import { TimeoutError, withTimeout } from "@/lib/withTimeout";

// La fonction peut ne jamais répondre (constat du 19/08/2026) : l'écran reprend la main, elle continue côté serveur.
const GENERATION_TIMEOUT_MS = 150_000;
const PHOTO_TIMEOUT_MS = 60_000;

const AdminBreeds = () => {
  const [params] = useSearchParams();
  const { data } = useMissingBreeds();
  const { refresh } = useContentActions();
  const [form, setForm] = useState<{ species: string; breed: string } | null>(() => (params.get("race") ? { species: params.get("espece") || "dog", breed: params.get("race")! } : null));
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);

  const missing = data?.missing ?? [];
  const shown = all ? missing : missing.slice(0, 3);
  const v = form ? validateGenerationInput(form.species, form.breed) : null;
  const known = v?.ok && data ? findDuplicateFiche(v.species, v.breed, data.fiches) : null;
  const refusal = v?.ok && !known && !isPlausibleBreedInput(v.breed) ? invalidBreedMessage(v.breed) : null;

  const create = async () => {
    if (!v?.ok || known || refusal) return;
    setBusy(true);
    try {
      const { data: res, error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: { species: v.species, breed: v.breed } }), GENERATION_TIMEOUT_MS, "fiche de race");
      if (error) { toast.error(await functionError(error, "La fiche n'a pas pu être créée.")); return; }
      if (res?.id) await logAdminAction({ action: "content_ai_generate", targetType: "breed_profiles", targetId: res.id, metadata: { title: v.breed, species: v.species } });
      toast.success(`Fiche ${v.breed} en ligne${res?.image_status === "stored" ? "" : ", sans photo pour l'instant"}. Relisez-la.`);
      setForm(null);
      await refresh();
    } catch (e) {
      toast[e instanceof TimeoutError ? "warning" : "error"](e instanceof TimeoutError ? "La fiche prend plus de temps que prévu. Elle arrivera dans la liste." : "La fiche n'a pas pu être créée.");
    } finally { setBusy(false); }
  };

  const findPhoto = async (r: ContentRow) => {
    const { data: rows, error: readError } = await supabase.from("breed_profiles").select("species, breed").eq("id", r.id);
    const b = rows?.[0];
    if (readError || !b) { toast.error("La fiche n'a pas pu être relue."); return; }
    toast.message("Recherche d'une photo sur Wikipédia…");
    try {
      const { data: res, error } = await withTimeout(supabase.functions.invoke("generate-breed-profile", { body: { species: b.species, breed: b.breed, image_only: true } }), PHOTO_TIMEOUT_MS, "photo de race");
      if (error) toast.error(await functionError(error, "La recherche de photo a échoué."));
      else if (res?.image_status === "stored") toast.success(`Photo ajoutée : ${r.label}. Vérifiez-la sur la fiche.`);
      else toast.warning(`Aucune photo trouvée pour ${r.label}.`);
      await refresh();
    } catch { toast.warning("La recherche de photo prend plus de temps que prévu. Rouvrez la page dans un instant."); }
  };

  return (
    <>
      <ContentTable kind="breeds" canHide={false}
        action={<Button size="sm" className="min-h-12 shrink-0 rounded-full px-5 text-base font-semibold" onClick={() => setForm({ species: "dog", breed: "" })}>Ajouter une race</Button>}
        moreFilters={[{ key: "photo", label: "Sans photo", test: (r) => r.extra === 0 }]}
        note={(r) => [PET_SPECIES_LABELS[r.detail] ?? "", r.extra === 0 ? "sans photo" : ""].filter(Boolean).join(" · ")}
        menu={(r) => r.extra === 0 && <ContentMenuItem icon={<ImageDown className="h-4 w-4" />} title="Chercher une photo" text="Sur Wikipédia, sans toucher au texte" onSelect={() => void findPhoto(r)} />}>
        {missing.length > 0 && (
          <section className={`${PANEL} mb-6`} aria-label="Races sans fiche">
            <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">{missing.length > 1 ? `${missing.length} races déclarées, sans fiche` : "1 race déclarée, sans fiche"}</h2>
            <ul className="divide-y divide-border">
              {shown.map((m) => (
                <DecisionLine key={`${m.species}-${m.key}`} title={capital(m.displayBreed)}
                  text={`${PET_SPECIES_LABELS[m.species] ?? "Animal"}, ${m.animals} ${m.animals > 1 ? "animaux" : "animal"} chez nos membres${m.liveSits > 0 ? `, ${m.liveSits} annonce${m.liveSits > 1 ? "s" : ""} en ligne` : ""}`}>
                  <Button variant="outline" className={PILL} onClick={() => setForm({ species: m.species, breed: m.displayBreed })}>Préparer la fiche</Button>
                </DecisionLine>
              ))}
            </ul>
            {missing.length > 3 && <button type="button" className="min-h-11 text-base font-semibold text-primary underline-offset-4 hover:underline" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Replier" : `Voir les ${missing.length - 3} suivantes`}</button>}
          </section>
        )}
      </ContentTable>
      <Dialog open={!!form} onOpenChange={(o) => { if (!o) setForm(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter une race</DialogTitle>
            <DialogDescription>Un premier texte est écrit automatiquement et mis en ligne, avec une photo de Wikipédia quand il y en a une. Relisez la fiche juste après.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (!busy) void create(); }}>
            <label className="grid gap-1.5 text-base">Espèce
              <select value={form?.species ?? "dog"} onChange={(e) => setForm({ species: e.target.value, breed: form?.breed ?? "" })} className="h-12 rounded-md border border-input bg-background px-3 text-base">
                {Object.entries(PET_SPECIES_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-base">Race<Input value={form?.breed ?? ""} onChange={(e) => setForm({ species: form?.species ?? "dog", breed: e.target.value })} className="h-12 text-base" /></label>
            {known && <p role="status" className="text-base text-foreground">Cette race a déjà sa fiche : {capital(known.breed)}.</p>}
            {refusal && <p role="status" className="text-base text-destructive">{refusal}</p>}
            <Button type="submit" className="min-h-12 text-base" disabled={!v?.ok || !!known || !!refusal || busy || !data}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ? "Écriture, environ une minute…" : "Créer la fiche"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminBreeds;
