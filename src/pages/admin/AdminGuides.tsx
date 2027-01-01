/** Lot OUT4 : guides locaux, sur le modèle commun des contenus. Les demandes d'abord. */
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ContentTable, PANEL } from "@/components/admin/contents/ContentTable";
import { GuideRequestLines } from "@/components/admin/contents/GuideRequests";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useContentActions, useContentsBoard } from "@/hooks/useContents";

const AdminGuides = () => {
  const { data } = useContentsBoard();
  const { createGuide } = useContentActions();
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("FR");
  const [busy, setBusy] = useState(false);
  const guides = data?.guides ?? [];

  const create = async () => {
    setBusy(true);
    const ok = await createGuide({ city, postalCode, country: country.trim().toUpperCase() || "FR" });
    setBusy(false);
    if (ok) { setCity(""); setPostalCode(""); setCountry("FR"); setOpen(false); }
  };

  return (
    <>
      <ContentTable kind="guides"
        action={<Button size="sm" className="min-h-12 shrink-0 rounded-full px-5 text-base font-semibold" onClick={() => setOpen(true)}>Ajouter un guide</Button>}
        hideText="Le guide quitte le site et les annonces qui le citent. Ses lieux sont gardés et il se remet en ligne en un geste.">
        {guides.length > 0 && (
          <section className={`${PANEL} mb-6`} aria-label="Guides demandés">
            <h2 className="font-heading text-xl font-semibold text-foreground sm:text-[22px]">Guides demandés</h2>
            <ul className="divide-y divide-border"><GuideRequestLines guides={guides} /></ul>
          </section>
        )}
      </ContentTable>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un guide</DialogTitle>
            <DialogDescription>Les lieux viennent d'OpenStreetMap. Le guide est relu le lendemain matin, puis mis en ligne.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (city.trim() && !busy) void create(); }}>
            <label className="grid gap-1.5 text-base">Commune<Input value={city} onChange={(e) => setCity(e.target.value)} className="h-12 text-base" /></label>
            <div className="grid grid-cols-2 gap-4">
              <label className="grid gap-1.5 text-base">Code postal<Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="h-12 text-base" /></label>
              <label className="grid gap-1.5 text-base">Pays, en deux lettres<Input value={country} maxLength={2} onChange={(e) => setCountry(e.target.value)} className="h-12 text-base uppercase" /></label>
            </div>
            <Button type="submit" className="min-h-12 text-base" disabled={!city.trim() || busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Créer le guide</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminGuides;
