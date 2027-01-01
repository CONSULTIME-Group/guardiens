import { useNavigate, useLocation } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BACK_FALLBACK_PATH, hasInAppHistory } from "@/lib/backNavigation";

interface BackButtonProps {
  /** Variant "inline" : sans wrapper sticky, pour intégration dans une top bar existante. */
  inline?: boolean;
}

export const BackButton = ({ inline = false }: BackButtonProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Pas de bouton retour sur les destinations primaires de la bottom nav,
  // qui sont des hubs accessibles en 1 tap et portent leur propre navigation.
  // Lot HOME9 : la home ("/") est une page d'accueil, sans page précédente à proposer.
  const PRIMARY_HUBS = [
    "/",
    "/dashboard",
    "/messages",
    "/sits",
    "/search",
    "/search/annonces",
    "/recherche-gardiens",
    "/petites-missions",
  ];
  if (PRIMARY_HUBS.includes(location.pathname)) return null;


  const btn = (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => (hasInAppHistory() ? navigate(-1) : navigate(BACK_FALLBACK_PATH, { replace: true }))}
      className={
        inline
          ? "-ml-1 h-11 w-11 shrink-0 justify-center p-0 text-foreground hover:text-foreground"
          : "gap-1.5 text-muted-foreground hover:text-foreground -ml-2 h-8 px-2 min-w-0 shrink"
      }
      aria-label="Revenir à la page précédente"
    >
      <ArrowLeft className={inline ? "h-5 w-5 shrink-0" : "h-4 w-4 shrink-0"} />
      {/* Lot CLE9 : dans l'en-tête du téléphone, la flèche seule (« Retour » chevauchait le logo). */}
      {!inline && <span className="text-sm hidden min-[380px]:inline">Retour</span>}
    </Button>
  );

  if (inline) return btn;

  return (
    <div className="sticky top-12 md:top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border px-4 py-2 md:px-6">
      {btn}
    </div>
  );
};
