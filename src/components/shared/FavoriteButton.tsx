import { Heart } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useIsFavorite, useToggleFavorite } from "@/hooks/useFavorites";
import { toast } from "sonner";

interface FavoriteButtonProps {
  targetType: "sitter" | "sit";
  targetId: string;
  size?: "sm" | "md";
  className?: string;
  /** Chemin de redirection après inscription pour visiteur anonyme (vague 40). */
  anonRedirect?: string;
}

const FavoriteButton = ({ targetType, targetId, size = "sm", className = "", anonRedirect }: FavoriteButtonProps) => {
  const { user } = useAuth();
  const isFavorite = useIsFavorite(targetType, targetId);
  const { mutate, isPending } = useToggleFavorite();

  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  // Lot LIS11 : cible de 44 px au doigt, l'icône garde sa taille.
  const btnSize = size === "sm" ? "p-1.5 min-h-11 min-w-11 inline-flex items-center justify-center" : "p-2 min-h-11 min-w-11 inline-flex items-center justify-center";

  if (!user) {
    if (!anonRedirect) return null;
    return (
      <Link
        to={`/inscription?redirect=${encodeURIComponent(anonRedirect)}`}
        onClick={(e) => e.stopPropagation()}
        className={`${btnSize} rounded-full transition-all hover:scale-110 text-muted-foreground bg-background/80 hover:bg-muted ${className}`}
        aria-label="Créer un compte pour ajouter aux favoris"
      >
        <Heart className={iconSize} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        mutate(
          { targetType, targetId, isFavorite },
          {
            onSuccess: () => {
              toast.success(isFavorite ? "Retiré des favoris" : "Ajouté aux favoris");
            },
          }
        );
      }}
      className={`${btnSize} rounded-full transition-all hover:scale-110 ${
        isFavorite
          ? "text-red-500 bg-red-50 hover:bg-red-100"
          : "text-muted-foreground bg-background/80 hover:bg-muted"
      } ${className}`}
      aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      <Heart className={`${iconSize} ${isFavorite ? "fill-current" : ""}`} />
    </button>
  );
};

export default FavoriteButton;
