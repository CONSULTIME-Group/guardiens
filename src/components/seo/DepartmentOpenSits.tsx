import { Link } from "@/lib/router-compat";
import type { RecentPublishedSit } from "@/hooks/useRecentPublishedSits";
import { cleanListingTitle } from "@/components/landing/LiveListingsStrip";
import { homeListingPlace } from "@/lib/homeListingPlace";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";

/**
 * Gardes ouvertes du département puis des limitrophes, les illustrées d'abord.
 * Lot DEP7 : une garde déjà commencée n'est plus proposée. La vue publique rend
 * le dernier jour de la tranche du début (10, 20, fin de mois) : la garde sort
 * de la page quand cette tranche est passée.
 */
export function pickDepartmentSits(sits: RecentPublishedSit[], code: string | null, neighborCodes: string[], today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" })): RecentPublishedSit[] {
  if (!code) return [];
  const rank = (s: RecentPublishedSit) => (s.departement_code === code ? 0 : neighborCodes.includes(s.departement_code ?? "") ? 1 : 2);
  return sits
    .filter((s) => rank(s) < 2 && !(s.start_date && s.start_date < today))
    .sort((a, b) => rank(a) - rank(b) || Number(!!b.cover_photo_url) - Number(!!a.cover_photo_url));
}

const SHOWN = 2;

/** Lot DEP1 : bloc absent sans garde ouverte dans la zone. */
export default function DepartmentOpenSits({ sits, deptIn, onlyHere }: { sits: RecentPublishedSit[]; deptIn: string; onlyHere: boolean }) {
  if (sits.length === 0) return null;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-sits">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-6">
        Des maisons à garder {deptIn}{onlyHere ? "" : " et à côté"}
      </h2>
      <ul className="grid gap-8 sm:grid-cols-2">
        {sits.slice(0, SHOWN).map((s) => (
          <li key={s.id}>
            <Link to={`/annonces/${s.slug || s.id}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background">
              {s.cover_photo_url ? (
                <img
                  src={storageImageUrl(s.cover_photo_url, { width: 480, height: 320 }) || s.cover_photo_url}
                  srcSet={storageImageSrcSet(s.cover_photo_url, [480, 800], 75, 3 / 2)}
                  sizes="(min-width: 640px) 480px, 100vw"
                  alt=""
                  width={480}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/2] w-full rounded-2xl bg-muted object-cover"
                />
              ) : (
                <span className="block aspect-[3/2] w-full rounded-2xl bg-muted" aria-hidden="true" />
              )}
              <span className="mt-3 block font-heading text-xl font-bold leading-snug text-primary group-hover:underline">{cleanListingTitle(s.title) || "Garde de maison"}</span>
              <span className="block text-base text-foreground/80">{homeListingPlace({ city: s.city, departementCode: s.departement_code, country: s.country })}</span>
              <span className="block text-base text-muted-foreground">{publicSitPeriod(s.start_date, s.end_date)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link to="/annonces" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Voir toutes les annonces</Link>
      </p>
    </section>
  );
}
