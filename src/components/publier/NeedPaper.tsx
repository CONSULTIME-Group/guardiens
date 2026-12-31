/** Lot PUBL2 : la demande telle qu'elle sera lue, un papier punaisé avec ses languettes. */
import { NEED_DEFAULT_ART } from "@/components/publier/needArt";

interface Props { title: string; words: string; lines: string[]; art: string | null; when: string; duration: string; city: string; exchange: string; firstName: string; step: number }

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);

export default function NeedPaper({ title, words, lines, art, when, duration, city, exchange, firstName, step }: Props) {
  return (
    <article className="pb-mot" data-testid="need-paper">
      <img src={art ?? NEED_DEFAULT_ART} alt="" />
      <p className="pb-sur">Qui peut m'aider ?</p>
      <h2>{title.trim() || "Votre demande"}</h2>
      {words.trim() && <p className="whitespace-pre-line">{words.trim()}</p>}
      {lines.length > 0 && <p>{lines.join(". ")}.</p>}
      {when || duration ? <p><b className="font-semibold">{cap(when) || "Le jour se choisit ensemble"}</b>{duration && <><br />{duration}</>}</p> : <p className="pb-todo">{step > 2 ? "Le jour se choisit ensemble" : "Le jour et le lieu"}</p>}
      {exchange && <p>En retour : {low(exchange)}.</p>}
      <p className="pb-by">{[firstName, city].filter(Boolean).join(", ")}</p>
      <div className="pb-lan" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i}>Je peux</i>)}</div>
    </article>
  );
}
