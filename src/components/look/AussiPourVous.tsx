import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useCarnet } from "@/components/keys/Carnet";
import { CARNET_LABEL, CARNET_PATH } from "@/lib/keysCarnet";
import { gradeTitle } from "@/lib/keysGrades";
import { trackEvent } from "@/lib/analytics";

/**
 * Lot LIS2 (13/12/2026, maquette « Tableau de bord : une carte, une action » du canevas
 * https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Ok go » de Jérémie) : au téléphone,
 * sous la carte d'accueil, les autres portes du tableau de bord en lignes simples,
 * une ligne par geste, au lieu de pastilles, d'une carte entraide et du bandeau du jeu.
 * Rendu seulement avec l'allure « pinceau » (aperçu ?pinceau=1 tant que LOOK_LIVE est fermé).
 */
export type AussiRow = {
  key: string;
  label: string;
  sub?: string;
  to: string;
  count?: number;
};

export const AUSSI_TITLE = "Aussi pour vous";

/**
 * Lignes « Aussi pour vous » : les tâches en attente (messages, phrase d'entraide…),
 * puis le coup de main, avec le nombre de personnes prêtes à aider quand il est connu.
 * Le coup de main en cours garde sa carte (EntraideLine) : la ligne ne se répète pas.
 */
export function aussiRows({
  todos,
  helpersCount,
  radiusKm,
  hasActiveMission,
}: {
  todos: { key: string; label: string; to: string; count?: number }[];
  helpersCount: number;
  radiusKm: number;
  hasActiveMission: boolean;
}): AussiRow[] {
  const rows: AussiRow[] = todos.map((t) => ({ key: t.key, label: t.label, to: t.to, count: t.count }));
  if (!hasActiveMission) {
    rows.push({
      key: "coup-de-main",
      label: "Demander un coup de main",
      sub: helpersCount > 0
        ? `${helpersCount} ${helpersCount > 1 ? "personnes prêtes" : "personne prête"} à aider à moins de ${radiusKm} km`
        : "Jardin, courses, trajets : près de chez vous",
      to: "/petites-missions/creer",
    });
  }
  return rows;
}

function Row({ row, onClick }: { row: AussiRow; onClick?: () => void }) {
  return (
    <li>
      <Link
        to={row.to}
        onClick={() => {
          onClick?.();
          void trackEvent("dashboard_aussi_clicked", { metadata: { key: row.key } });
        }}
        data-testid={`aussi-${row.key}`}
        className="flex min-h-[60px] items-center justify-between gap-3 border-t border-border py-2 pl-1 pr-0.5 text-foreground no-underline"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-body text-[17px] font-semibold leading-snug">
            {row.label}
            {typeof row.count === "number" && row.count > 0 && (
              <span className="rounded-full bg-primary px-[8px] text-[13px] leading-[22px] text-primary-foreground">{row.count}</span>
            )}
          </span>
          {row.sub && <span className="font-body text-[15px] leading-snug text-muted-foreground">{row.sub}</span>}
        </span>
        <ChevronRight className="h-[22px] w-[22px] shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** Ligne du centre de récompenses : rien tant que le jeu est fermé ou le grade inconnu. */
function KeysRow() {
  const { enabled, grade } = useCarnet();
  if (!enabled || !grade) return null;
  const level = Math.max(1, Math.min(6, grade.level || 1));
  return <Row row={{ key: "recompenses", label: CARNET_LABEL, sub: gradeTitle(level, grade.commune), to: CARNET_PATH }} />;
}

export function AussiPourVous({ rows, withKeys = true }: { rows: AussiRow[]; withKeys?: boolean }) {
  return (
    <section aria-labelledby="aussi-pour-vous" data-testid="aussi-pour-vous" className="pt-1">
      <h2 id="aussi-pour-vous" className="m-0 mb-1 font-body text-[14px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {AUSSI_TITLE}
      </h2>
      <ul className="m-0 list-none p-0">
        {rows.map((r) => (
          <Row key={r.key} row={r} />
        ))}
        {withKeys && <KeysRow />}
      </ul>
    </section>
  );
}

export default AussiPourVous;
