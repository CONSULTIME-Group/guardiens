/** Lot PUBL1 : la sortie telle qu'elle sera lue, une invitation où il reste des chaises. */
import { feeLabel, outingDateLabel, draftStartsAt, parseFee, placeLabelWithNote, type OutingDraft } from "@/lib/outings";
import { extraLines, type OutingExtras } from "@/lib/outingStory";
import { CATEGORY_ART } from "@/components/publier/ideaArt";

const Todo = ({ children }: { children: string }) => <span className="pb-todo">{children}</span>;

export default function Invitation({ draft, extras, art, firstName, month }: { draft: OutingDraft; extras: OutingExtras; art: string | null; firstName: string; /** « janvier » : une envie, sans jour. */ month?: string }) {
  const start = draftStartsAt(draft);
  const city = draft.city.trim();
  const place = draft.placeKind === "online" ? "En ligne"
    : draft.placeKind === "home" ? `Chez ${firstName || "vous"}${draft.placeLabel.trim() || city ? `, ${draft.placeLabel.trim() || city}` : ""}`
      : draft.placeLabel.trim() ? [placeLabelWithNote(draft), city && !draft.placeLabel.includes(city) ? city : ""].filter(Boolean).join(", ") : "";
  const fee = draft.free ? null : parseFee(draft.fee);
  const lines = extraLines(extras, draft.setting === "outdoor");
  const seats = month ? 3 : draft.capacity;
  const taken = month ? 1 : draft.reserved;
  return (
    <article className="pb-inv" data-testid="invitation">
      <img src={art ?? (draft.category ? CATEGORY_ART[draft.category] : CATEGORY_ART.balades)} alt="" />
      <h2>{draft.title.trim() || "Votre sortie"}</h2>
      {draft.description.trim() && <p className="pb-soft whitespace-pre-line">{draft.description.trim()}</p>}
      <p className="pb-when">{month ? `En ${month}, près de chez vous` : start ? outingDateLabel(start.toISOString()).replace(/(\d+) h/, "$1\u00a0h") : <Todo>Le jour et l'heure</Todo>}</p>
      {!month && <p>{place || <Todo>Le rendez-vous</Todo>}</p>}
      {!month && lines.map((l) => <p key={l}>{l}</p>)}
      {fee !== null && <p>{feeLabel(fee)}</p>}
      <div className="pb-seats" role="img" aria-label={month ? "Une chaise prise, la vôtre" : `${draft.capacity} places, ${draft.capacity - draft.reserved} à prendre`}>
        {Array.from({ length: seats }, (_, i) => <i key={i} data-taken={i < taken || undefined}>{i === 0 ? firstName.charAt(0).toUpperCase() : ""}</i>)}
      </div>
      {!month && <p className="pb-soft">{draft.capacity - draft.reserved > 1 ? `${draft.capacity - draft.reserved} places à prendre` : "Une place à prendre"}</p>}
    </article>
  );
}
