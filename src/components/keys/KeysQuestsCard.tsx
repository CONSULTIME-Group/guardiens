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
import { Link } from "react-router-dom";
import { useMyQuests } from "@/hooks/useKeysGrades";
import { trackEvent } from "@/lib/analytics";
import {
  hasQuests,
  nextQuestsLine,
  questHref,
  questWhy,
  seriesLine,
  type MemberQuest,
} from "@/lib/keysQuests";
import DashEyebrow from "@/components/dashboard/owner/DashEyebrow";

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
      className="border-t border-border pt-[14px] first:border-t-0 first:pt-0"
      data-testid={`keys-quest-${quest.code}`}
      data-status={quest.status}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={
            done
              ? "mt-[2px] inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
              : "mt-[2px] inline-flex h-6 w-6 shrink-0 rounded-full border-2 border-[#D9CFC1]"
          }
        >
          {done && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-[15.5px] font-semibold leading-snug ${done ? "text-muted-foreground" : "text-foreground"}`}>
            {quest.title}
            {done && <span className="sr-only"> : quête faite</span>}
          </p>
          {!done && (
            <p className="mt-1 text-[14px] leading-snug text-muted-foreground line-clamp-3">{questWhy(quest)}</p>
          )}
          <p className="mt-1.5 text-[13.5px] font-semibold text-[#8A5D3B]" data-testid="keys-quest-points">
            +{quest.points} points{done ? " gagnés" : ""}
          </p>
          {href && (
            <Link
              to={href}
              onClick={onClick}
              data-testid="keys-quest-cta"
              className={
                primary
                  ? "mt-2 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-[14.5px] font-semibold text-primary-foreground hover:bg-primary/90"
                  : "mt-2 inline-flex min-h-[44px] items-center rounded-full border border-border px-5 text-[14.5px] font-semibold text-foreground hover:bg-muted"
              }
            >
              {quest.cta_label}
            </Link>
          )}
        </div>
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
      className="rounded-[22px] bg-card border border-border p-[22px]"
    >
      <h2 id="vos-quetes-titre" className="sr-only">Vos quêtes de la semaine</h2>
      <DashEyebrow>Vos quêtes de la semaine</DashEyebrow>
      <ul className="mt-[14px] space-y-[14px]">
        {list.map((q) => (
          <QuestRow key={q.id} quest={q} primary={q.id === firstOpen} role={role} />
        ))}
      </ul>
      <div className="mt-[16px] rounded-[14px] bg-[#F6EFE6] px-[14px] py-[12px]">
        <p className="text-[13.5px] font-semibold text-foreground" data-testid="keys-quests-series">
          {seriesLine(quests.series)}
        </p>
        <p className="mt-0.5 text-[13.5px] leading-snug text-muted-foreground" data-testid="keys-quests-next">
          {nextQuestsLine(quests.next_week)}
          {allDone ? " Toutes vos quêtes de la semaine sont faites." : " Celles de la semaine restent ouvertes jusqu'à dimanche soir."}
        </p>
      </div>
    </section>
  );
}
