/** Lot PUBL4 : l'annonce de garde telle qu'elle sera lue, un mot laissé sur la table de la cuisine. */
import { useLayoutEffect, useRef } from "react";
import arrivee from "@/assets/aquarelles/univers-gardes-320.webp";
import { isCoverDrawing } from "@/lib/cover";
import { petsPhrase, type GardePet } from "@/lib/gardeStory";
import { MAX_TITLE_LENGTH } from "@/lib/sitPublishRules";

export interface LetterTexts { title: string; absenceReason: string; sitterExpectations: string; place: string }
interface Props extends LetterTexts {
  dates: string | null;
  flexible: boolean;
  pets: GardePet[];
  photoUrl: string | null;
  firstName: string;
  /** À la relecture : chaque phrase se touche et se change. */
  onEdit?: (key: keyof LetterTexts, value: string) => void;
}

/** Une phrase du mot, qui grandit avec le texte. */
function Line({ label, value, onChange, className, max }: { label: string; value: string; onChange: (v: string) => void; className?: string; max?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} aria-label={label} value={value} maxLength={max} className={className} onChange={(e) => onChange(e.target.value)} />;
}

const sentences = (t: string) => (t.match(/[^.!?…]+[.!?…]*/g) ?? []).map((s) => s.trim()).filter(Boolean);

export default function TableLetter({ title, absenceReason, sitterExpectations, place, dates, flexible, pets, photoUrl, firstName, onEdit }: Props) {
  const described = pets.filter((p) => (p.character ?? "").trim());
  const signature = petsPhrase([{ name: firstName }, ...pets]);
  return (
    <article className="pb-let" data-testid="table-letter">
      {photoUrl ? <img className="pb-pola" src={photoUrl} alt={isCoverDrawing(photoUrl) ? "Un dessin, en attendant votre photo" : "La photo de votre annonce"} /> : <img src={arrivee} alt="" />}
      <h2>{onEdit ? <Line label="Titre" value={title} max={MAX_TITLE_LENGTH} onChange={(v) => onEdit("title", v.replace(/\n/g, " "))} /> : title.trim() || "Votre annonce"}</h2>
      <p className={dates ? "pb-date" : "pb-todo"}>{dates ? `${dates}${flexible ? ", à un jour près" : ""}` : "Vos dates viendront ici"}</p>
      <p>Bonjour,</p>
      {onEdit ? <Line label="Votre départ" value={absenceReason} onChange={(v) => onEdit("absenceReason", v)} /> : <p className="whitespace-pre-line">{absenceReason}</p>}
      {described.map((p, i) => (
        <div key={p.id ?? `${p.name}-${i}`}>
          <p><b className="font-semibold">{p.name}, en vrai :</b></p>
          <ul>{sentences(p.character ?? "").map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ))}
      {onEdit && place.trim() ? <Line label="L'endroit que vous aimez" value={place} max={800} onChange={(v) => onEdit("place", v)} /> : place.trim() && <p className="whitespace-pre-line">{place}</p>}
      {onEdit ? <Line label="La personne que vous cherchez" value={sitterExpectations} onChange={(v) => onEdit("sitterExpectations", v)} /> : <p className="whitespace-pre-line">{sitterExpectations}</p>}
      {signature && <p className="pb-sig">{signature}</p>}
    </article>
  );
}
