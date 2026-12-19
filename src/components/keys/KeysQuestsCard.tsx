/**
 * Lot CLE3 (08/12/2026, maquette Claude Design « CLE3 Quêtes » validée le
 * 08/12) : « Vos quêtes de la semaine », en tête du tableau de bord (colonne
 * principale au téléphone, colonne de droite à l'ordinateur).
 *
 * Trois quêtes au plus, attribuées par la base le lundi. La première quête
 * ouverte porte le seul bouton plein ; une quête faite garde sa place, cochée,
 * avec ses points gagnés. Série et date des prochaines quêtes en pied.
 * Rendu seulement drapeau keys_enabled ouvert (ou compte admin).
 */
import { Link } from "@/lib/router-compat";
import { useMyQuests } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import {
  hasQuests,
  nextQuestsLine,
  questHref,
  questWhy,
  SERIES_TARGET,
  seriesLine,
  type MemberQuest,
} from "@/lib/keysQuests";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

function QuestRow({ quest, primary, role }: { quest: MemberQuest; primary: boolean; role: "owner" | "sitter" }) {
  const done = quest.status === "done";
  const href = done ? null : questHref(quest);
  const onClick = () => {
    try {
      void trackEvent("keys_quest_clicked", {
        source: "/dashboard",
        metadata: { code: quest.code, rank: quest.rank, role },
      });
    } catch { /* mesure facultative */ }
  };

  return (
    <li
      className={`flex items-start gap-3 rounded-2xl border p-[14px] ${
        primary ? "border-[#CFE1D5] bg-[#F3F8F4]" : "border-border bg-card"
      }`}
      data-testid={`keys-quest-${quest.code}`}
      data-status={quest.status}
    >
      <span
        aria-hidden="true"
        className={
          done
            ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            : "inline-flex h-7 w-7 shrink-0 rounded-full border-2 border-[#CFC4B3]"
        }
      >
        {done && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={`text-[15.5px] font-semibold leading-snug ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
          {quest.title}
          {done && <span className="sr-only"> : quête faite</span>}
        </p>
        <p className="text-[13.5px] leading-snug text-muted-foreground line-clamp-3">{questWhy(quest)}</p>
        <p className="text-[13px] font-bold text-[#8A5D3B]" data-testid="keys-quest-points">
          +{quest.points} points{done ? " gagnés" : ""}
        </p>
        {href && (
          <Link
            to={href}
            onClick={onClick}
            data-testid="keys-quest-cta"
            className={
              primary
                ? "self-start inline-flex min-h-[44px] items-center rounded-full bg-primary px-[18px] text-[14px] font-bold text-primary-foreground hover:bg-primary/90"
                : "self-start inline-flex min-h-[44px] items-center text-[14px] font-semibold text-primary hover:underline underline-offset-4"
            }
          >
            {quest.cta_label}
          </Link>
        )}
      </div>
    </li>
  );
}

export default function KeysQuestsCard({ role }: { role: "owner" | "sitter" }) {
  const { quests } = useMyQuests();
  if (!quests || !hasQuests(quests)) return null;

  const list = [...quests.quests].sort((a, b) => a.rank - b.rank);
  const firstOpen = list.find((q) => q.status === "open" && questHref(q))?.id ?? null;
  const allDone = list.every((q) => q.status === "done");

  return (
    <section
      aria-labelledby="vos-quetes-titre"
      data-testid="keys-quests-card"
      className="rounded-[22px] bg-card border border-border p-[18px]"
    >
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="h-[2px] w-5 bg-[#8A5D3B]" />
        <h2 id="vos-quetes-titre" className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#8A5D3B]">
          Vos quêtes de la semaine
        </h2>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Comment fonctionnent les quêtes"
              className="-my-2.5 ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              data-testid="keys-quests-info"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v6M12 7.5v.5" />
              </svg>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[300px] rounded-2xl border-0 bg-foreground p-[18px] text-background">
            <p className="text-[14px] leading-relaxed">
              Chaque lundi, trois quêtes choisies pour vous. Une quête se coche dès que le geste est fait, et ses points
              comptent une fois.
            </p>
            <p className="mt-2 text-[14px] leading-relaxed">
              Une semaine avec au moins une quête faite allonge votre série.
            </p>
          </PopoverContent>
        </Popover>
      </div>
      <ol className="mt-[14px] flex flex-col gap-[10px]">
        {list.map((q) => (
          <QuestRow key={q.id} quest={q} primary={q.id === firstOpen} role={role} />
        ))}
      </ol>
      <div className="mt-[14px] flex items-center gap-[10px]">
        <div aria-hidden="true" className="flex gap-1.5">
          {Array.from({ length: SERIES_TARGET }, (_, i) => (
            <span key={i} className={`h-2 w-7 rounded-full ${i < Math.min(quests.series, SERIES_TARGET) ? "bg-primary" : "bg-[#E4DACB]"}`} />
          ))}
        </div>
        <p className="text-[13.5px] font-semibold text-foreground" data-testid="keys-quests-series">
          {seriesLine(quests.series)}
        </p>
      </div>
      <p className="mt-[10px] text-[13px] leading-snug text-muted-foreground" data-testid="keys-quests-next">
        {nextQuestsLine(quests.next_week)}
        {allDone ? " Toutes vos quêtes de la semaine sont faites." : " Celles de la semaine restent ouvertes jusqu'à dimanche soir."}
      </p>
    </section>
  );
}
