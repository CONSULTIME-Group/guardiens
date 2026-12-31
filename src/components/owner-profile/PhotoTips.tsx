/** Les conseils photo, repliés sous un lien : les photos passent en premier (lot PHOTO10). */
import { useState } from "react";
import PhotoExamplesDialog from "./PhotoExamplesDialog";

const TIPS = [
  "En pleine journée, rideaux ouverts.",
  "Une pièce rangée, photographiée depuis un angle.",
  "La pièce de vie, la chambre du gardien, l'extérieur.",
  "Vos animaux dans leur quotidien.",
  "Cadrez large : visages, plaques et numéros de rue restent hors de la photo.",
];

export default function PhotoTips({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "w-full" : ""}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={className}>Nos conseils pour de belles photos</button>
      {open && (
        <div className="pb-4 pt-1">
          <ul className="mb-3 list-disc space-y-1 pl-5 text-[17px] leading-snug">{TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
          <PhotoExamplesDialog />
        </div>
      )}
    </div>
  );
}
