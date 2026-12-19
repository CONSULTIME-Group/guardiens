import { Link } from "@/lib/router-compat";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useCarnet } from "@/components/keys/Carnet";
import { CARNET_LABEL, CARNET_PATH } from "@/lib/keysCarnet";
import { emblemSrc, gradeTitle } from "@/lib/keysGrades";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { VOIR_MOINS_LABEL, VOIR_PLUS_HINT, VOIR_PLUS_LABEL, type AussiArt, type AussiRow } from "@/lib/lookDashboard";
import bonjour from "@/assets/aquarelles/arrivee-bonjour-360.webp";
import coup from "@/assets/aquarelles/coup-de-main-448.webp";
import lettre from "@/assets/aquarelles/es-vide-lettre-256.webp";
import gardes from "@/assets/aquarelles/univers-gardes-320.webp";
import ensemble from "@/assets/aquarelles/univers-ensemble-320.webp";

/**
 * Lots LIS2 puis LIS3 (13/12/2026, maquettes « Tableau de bord v4 » du canevas
 * https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo) : au téléphone, sous la carte d'accueil,
 * les autres portes du tableau de bord en lignes illustrées (aquarelle détourée, titre en Playfair,
 * une ligne de contexte), puis « Voir plus » qui déplie le reste du tableau de bord.
 * Rendu seulement avec l'allure « pinceau » (ouverte à tous depuis LIS4, ?pinceau=off pour comparer).
 */
export type { AussiRow };
export const AUSSI_TITLE = "Aussi pour vous";

const ART: Record<AussiArt, string> = {
  bonjour,
  coup,
  lettre,
  gardes,
  ensemble,
  chat: "/saison/vides/hiver-chat-384.webp",
  depart: "/saison/vides/hiver-depart-384.webp",
};

function Row({ row, img, last }: { row: AussiRow; img?: string; last?: boolean }) {
  return (
    <li className={cn(!last && "border-b border-border")}>
      <Link
        to={row.to}
        onClick={() => void trackEvent("dashboard_aussi_clicked", { metadata: { key: row.key } })}
        data-testid={`aussi-${row.key}`}
        className="flex min-h-[76px] items-center gap-3.5 py-2 pl-0.5 pr-0.5 text-foreground no-underline"
      >
        {img ? (
          <img src={img} alt="" aria-hidden="true" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 shrink-0 object-contain" />
        ) : (
          <span className="h-14 w-14 shrink-0" aria-hidden="true" />
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2 font-heading text-[19px] font-semibold leading-tight">
            {row.label}
            {typeof row.count === "number" && row.count > 0 && (
              <span className="rounded-full bg-primary px-[8px] font-body text-[13px] font-semibold leading-[22px] text-primary-foreground">{row.count}</span>
            )}
          </span>
          {row.sub && <span className="font-body text-[16px] leading-snug text-muted-foreground">{row.sub}</span>}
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
  return <Row row={{ key: "recompenses", label: CARNET_LABEL, sub: gradeTitle(level, grade.commune), to: CARNET_PATH }} img={emblemSrc(level, 96)} last />;
}

export function AussiPourVous({
  rows,
  withKeys = true,
  more,
}: {
  rows: AussiRow[];
  withKeys?: boolean;
  more?: { open: boolean; onToggle: () => void };
}) {
  return (
    <section aria-labelledby="aussi-pour-vous" data-testid="aussi-pour-vous">
      <h2 id="aussi-pour-vous" className="m-0 mb-0.5 font-body text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">
        {AUSSI_TITLE}
      </h2>
      <ul className="m-0 list-none p-0">
        {rows.map((r, i) => (
          <Row key={r.key} row={r} img={r.art ? ART[r.art] : undefined} last={!withKeys && i === rows.length - 1} />
        ))}
        {withKeys && <KeysRow />}
      </ul>
      {more && (
        <button
          type="button"
          onClick={() => {
            more.onToggle();
            void trackEvent("dashboard_aussi_clicked", { metadata: { key: more.open ? "voir_moins" : "voir_plus" } });
          }}
          aria-expanded={more.open}
          data-testid="aussi-voir-plus"
          className="mt-2.5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#CFC4B3] text-[17px] font-semibold text-foreground"
        >
          {more.open ? VOIR_MOINS_LABEL : VOIR_PLUS_LABEL}
          {!more.open && <span className="font-normal text-muted-foreground">· {VOIR_PLUS_HINT}</span>}
          <ChevronDown className={cn("h-5 w-5 transition-transform", more.open && "rotate-180")} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

export default AussiPourVous;
