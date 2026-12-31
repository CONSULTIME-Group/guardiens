/** Lot PUBL3 : la balade telle qu'elle sera lue, une page de carnet. */
import type { ReactNode } from "react";
import { WALK_MOMENTS, type WalkMoments } from "@/lib/walkStory";

interface Props { name: string; start: string; city: string; facts: string[]; moments: WalkMoments; single: boolean; dog: string[]; map?: ReactNode }

export default function WalkPage({ name, start, city, facts, moments, single, dog, map }: Props) {
  const told = WALK_MOMENTS.filter((m) => moments[m.key].trim());
  return (
    <article className="pb-car" data-testid="walk-page">
      {map ?? <img src="/cles/cartes/carnet_de_balades.webp" alt="" />}
      <h2>{name.trim() || start.trim() || "Votre balade"}</h2>
      <p>{start.trim() ? `Départ : ${start.trim()}, ${city}` : <span className="pb-todo">Le départ, à {city}</span>}</p>
      <p>{facts.length ? <b className="font-semibold">{facts.join(", ")}</b> : <span className="pb-todo">Durée et distance</span>}</p>
      {told.length === 0 ? <p className="pb-todo">Trois moments du chemin</p>
        : single ? <p>{moments.leave}</p>
          : <dl>{told.map((m) => <div key={m.key}><dt>{m.label}</dt><dd>{moments[m.key]}</dd></div>)}</dl>}
      {dog.length > 0 && <p>Avec un chien : {dog.join(", ")}.</p>}
    </article>
  );
}
