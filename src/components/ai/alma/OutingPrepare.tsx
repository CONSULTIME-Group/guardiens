/** Lot ALM6 (maquette « Alma prépare, vous relisez ») : quand, où, puis le formulaire déjà rempli. */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { weekendChips } from "@/lib/nearbyMembers";
import { OUTING_PLACE_KINDS } from "@/lib/outings";
import { readOutingPrefill, withOutingChoice } from "@/lib/outingPrefill";

const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-4 text-[15px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-primary bg-primary/10" : "border-input bg-card"}`;

const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  const s = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export default function OutingPrepare({ path: initial, onFollow }: { path: string; onFollow: (path: string) => void }) {
  const [path, setPath] = useState(initial);
  const draft = readOutingPrefill(new URLSearchParams(path.split("?")[1] ?? ""));
  const [days] = useState(() => {
    const weekend = weekendChips();
    return draft.date && !weekend.some((d) => d.value === draft.date) ? [{ value: draft.date, label: dayLabel(draft.date) }, ...weekend] : weekend;
  });
  const choose = (key: "jour" | "lieu", value: string) => setPath((p) => withOutingChoice(p, key, value));

  return (
    <div className="mt-3 rounded-[20px] border border-border bg-card p-5" data-testid="alma-prepare-outing">
      <p className="font-heading text-[19px] font-semibold leading-tight text-foreground">{draft.title}</p>
      <div role="group" aria-label="Quand" className="mt-4">
        <p className="text-[15px] font-semibold text-foreground">Quand ?</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {days.map((d) => <button key={d.value} type="button" aria-pressed={draft.date === d.value} onClick={() => choose("jour", d.value)} className={chip(draft.date === d.value)}>{d.label}</button>)}
        </div>
      </div>
      <div role="group" aria-label="Où" className="mt-4">
        <p className="text-[15px] font-semibold text-foreground">Où ?</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {OUTING_PLACE_KINDS.map((p) => <button key={p.value} type="button" aria-pressed={draft.placeKind === p.value} onClick={() => choose("lieu", p.value)} className={chip(draft.placeKind === p.value)}>{p.label}</button>)}
        </div>
      </div>
      {draft.description && (
        <div className="mt-4 rounded-[14px] bg-background p-4">
          <p className="text-[14px] font-semibold text-muted-foreground">Ce que les membres verront</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{draft.description}</p>
        </div>
      )}
      <div className="pt-5"><Button type="button" onClick={() => onFollow(path)} className="h-auto min-h-12 w-full whitespace-normal rounded-full text-[16px] font-semibold">Relire et publier</Button></div>
      <p className="mt-3 text-center text-[14px] leading-snug text-muted-foreground">Le formulaire s'ouvre déjà rempli. Vous changez ce que vous voulez.</p>
    </div>
  );
}
