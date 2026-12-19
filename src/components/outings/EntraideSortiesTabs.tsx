import { Link } from "@/lib/router-compat";
import { OUTING_COPY } from "@/lib/outings";

/**
 * Lot SORT1 : les sous-onglets de la rubrique « Entraide & sorties ».
 * Lot HOME1 : les projets participatifs y entrent en troisième onglet.
 * Lot QDC1 (08/12/2026) : « Questions » en quatrième onglet (/questions).
 * Quatre adresses distinctes, donc des liens ; libellés en 14 px sous 640 px
 * pour tenir à 360 px.
 */
type HubTab = "entraide" | "sorties" | "projets" | "questions";

const EntraideSortiesTabs = ({ active }: { active: HubTab }) => {
  const tab = (key: HubTab, to: string) => {
    const current = active === key;
    return (
      <Link
        to={to}
        aria-current={current ? "page" : undefined}
        className={`flex h-11 items-center justify-center rounded-xl px-1 md:h-12 text-sm sm:text-base no-underline ${
          current ? "bg-card font-semibold text-foreground shadow-sm" : "font-medium text-muted-foreground hover:text-foreground"
        }`}
      >
        {OUTING_COPY.tabs[key]}
      </Link>
    );
  };
  return (
    <nav aria-label={OUTING_COPY.hubTitle} data-testid="entraide-sorties-tabs" className="grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1">
      {tab("entraide", "/petites-missions")}
      {tab("sorties", "/sorties")}
      {tab("projets", "/projets")}
      {tab("questions", "/questions")}
    </nav>
  );
};

export default EntraideSortiesTabs;
