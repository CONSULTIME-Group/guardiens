/**
 * Sidebar fiche annonce : profil hôte, lien guide local,
 * lien "voir les gardiens du coin", encart réassurance.
 * Aucune icône Lucide décorative, texte pur (mem://constraints/no-icons-in-content).
 */
import { Link } from "@/lib/router-compat";
import { ChevronRight } from "lucide-react";
import VerifiedBadge from "@/components/profile/VerifiedBadge";
import { avatarImageUrl } from "@/lib/storageImage";

interface SitSidebarProps {
  hasOwnerCard: boolean;
  owner: any;
  ownerName: string;
  cityName: string;
  ownerBio: string;
  hasLocalGuide: boolean;
  /** La page ville /house-sitting/<slug> existe réellement (sinon lien vers un 404). */
  hasCityPage: boolean;
  citySlug: string | null;
  showSittersLink: boolean;
  sittersLink: string | null;
  sittersScope: { mode: "city" | "dept"; count: number } | null | undefined;
  deptCode?: string;
}

const SitSidebar = ({
  hasOwnerCard,
  owner,
  ownerName,
  cityName,
  ownerBio,
  hasLocalGuide,
  hasCityPage,
  citySlug,
  showSittersLink,
  sittersLink,
  sittersScope,
  deptCode,
}: SitSidebarProps) => {
  return (
    <aside className="space-y-4">
      {hasOwnerCard && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
            Votre hôte
          </p>
          <div className="flex items-center gap-3 mb-3">
            {owner.avatar_url ? (
              <img
                src={avatarImageUrl(owner.avatar_url, 112)}
                alt={ownerName}
                className="w-14 h-14 rounded-full object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-xl font-semibold text-muted-foreground">
                {ownerName?.[0] ?? "?"}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Link
                  to={`/gardiens/${owner.id}`}
                  className="font-semibold text-sm hover:text-primary transition-colors truncate"
                >
                  {ownerName}
                </Link>
                {owner.identity_verified && <VerifiedBadge size="sm" />}
              </div>
              {cityName && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {cityName}
                </p>
              )}
            </div>
          </div>
          {ownerBio && (
            <p className="text-[13px] text-muted-foreground leading-relaxed line-clamp-5">
              {ownerBio}
            </p>
          )}
        </div>
      )}

      {hasLocalGuide && citySlug && (
        <Link
          to={`/guides/${citySlug}`}
          className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 transition-colors group"
        >
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                Guide local
              </p>
              <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                Découvrir {cityName}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                Vétos, parcs à chiens, bonnes adresses du coin.
              </p>
            </div>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
            />
          </div>
        </Link>
      )}

      {hasCityPage && citySlug && cityName && (
        <Link
          to={`/house-sitting/${citySlug}`}
          className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 transition-colors group"
        >
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                Toutes les gardes
              </p>
              <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                Voir toutes les annonces à {cityName}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                Maisons, animaux et dates disponibles près de chez vous.
              </p>
            </div>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
            />
          </div>
        </Link>
      )}

      {showSittersLink && sittersLink && sittersScope && (
        <Link
          to={sittersLink}
          className="block rounded-2xl border border-border bg-card p-5 hover:border-primary/50 transition-colors group"
        >
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                Communauté locale
              </p>
              <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                {sittersScope.mode === "city"
                  ? `Voir les gardiens à ${cityName}`
                  : `Voir les gardiens du ${deptCode}`}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                {sittersScope.mode === "city"
                  ? `${sittersScope.count} gardiens inscrits à ${cityName}.`
                  : `${sittersScope.count} gardiens inscrits dans le département.`}
              </p>
            </div>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
            />
          </div>
        </Link>
      )}

      <div className="rounded-2xl bg-muted/50 p-5 text-xs text-muted-foreground space-y-2">
        <p className="font-semibold text-[13px] text-foreground">
          Guardiens est gratuit, entre gens du coin
        </p>
        <p className="leading-relaxed">
          Les gardes se font sans échange d'argent entre membres. Écusson « Identité vérifiée », avis croisés,
          accord de garde signé. La confiance entre gens du coin.
        </p>
      </div>
    </aside>
  );
};

export default SitSidebar;
