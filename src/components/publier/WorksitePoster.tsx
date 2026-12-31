/** Lot PUBL3 : le chantier tel qu'il sera lu, une affiche de village. */
import { dayPlan, WORKSITE_DEFAULT_ART } from "@/lib/worksiteStory";

interface Props { title: string; art: string | null; before: string; after: string; when: string; duration: string; city: string; places: number; plan: boolean; meal: boolean; skills: string[]; offers: string[]; step: number }

const low = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export default function WorksitePoster({ title, art, before, after, when, duration, city, places, plan, meal, skills, offers, step }: Props) {
  return (
    <article className="pb-aff" data-testid="worksite-poster">
      <p className="pb-big">Grand chantier</p>
      <img src={art ?? WORKSITE_DEFAULT_ART} alt="" />
      <h2>{title.trim() || "Votre chantier"}</h2>
      {(before.trim() || after.trim()) && <p className="pb-day">{before.trim() && <>Le matin : {before.trim()}.<br /></>}{after.trim() && <>Le soir : {after.trim()}.</>}</p>}
      {when || duration ? <p>{when && <b className="font-semibold">{cap(when)}</b>}{when && duration ? ", " : ""}{duration && (when ? low(duration) : duration)}{step > 1 && city ? `, ${city}` : ""}</p> : <p className="pb-todo">Quand et combien de temps</p>}
      {step > 1 && <p>{places > 1 ? `On vous attend à ${places}` : "On attend une personne"}</p>}
      {plan && <p>{dayPlan(meal)}</p>}
      {offers.length > 0 && <p>Sur place : {offers.map(low).join(", ")}.</p>}
      {skills.length > 0 && <p>Vous repartirez avec : {skills.map(low).join(", ")}.</p>}
    </article>
  );
}
