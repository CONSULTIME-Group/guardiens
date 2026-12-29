/** Lot OUT4 : pages villes, sur le modèle commun des contenus. Une page à la fois, jamais par lot. */
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ContentTable } from "@/components/admin/contents/ContentTable";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { functionError, useContentActions, useContentRows } from "@/hooks/useContents";
import { normalizeSearch } from "@/components/admin/ui";

const AdminCityPages = () => {
  const { data } = useContentRows("cities");
  const { refresh } = useContentActions();
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  const [department, setDepartment] = useState("");
  const [busy, setBusy] = useState(false);
  const key = (t: string) => normalizeSearch(t.trim()).replace(/[^a-z0-9]+/g, " ");
  const known = city.trim() ? data?.find((r) => key(r.label) === key(city)) : undefined;

  const create = async () => {
    setBusy(true);
    const { error } = await supabase.functions.invoke("generate-city-page", { body: { city: city.trim(), department: department.trim() || undefined } });
    setBusy(false);
    if (error) { toast.error(await functionError(error, "La page n'a pas pu être créée.")); return; }
    toast.success(`Page de ${city.trim()} créée`);
    setCity(""); setDepartment(""); setOpen(false);
    await refresh();
  };

  return (
    <>
      <ContentTable kind="cities" action={<Button size="sm" className="min-h-12 shrink-0 rounded-full px-5 text-base font-semibold" onClick={() => setOpen(true)}>Ajouter une ville</Button>} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter une ville</DialogTitle>
            <DialogDescription>La page est mise en ligne avec les données publiques de la commune (Insee, communes proches). Le département départage les villes du même nom.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (city.trim() && !known && !busy) void create(); }}>
            <label className="grid gap-1.5 text-base">Ville<Input value={city} onChange={(e) => setCity(e.target.value)} className="h-12 text-base" /></label>
            <label className="grid gap-1.5 text-base">Département<Input value={department} onChange={(e) => setDepartment(e.target.value)} className="h-12 text-base" /></label>
            {known && <p role="status" className="text-base text-foreground">{known.label} a déjà sa page{known.state === "hidden" ? ", masquée : remettez-la en ligne depuis la liste" : ""}.</p>}
            <Button type="submit" className="min-h-12 text-base" disabled={!city.trim() || !!known || busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Créer la page</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminCityPages;
