import { Link } from "@/lib/router-compat";
import type { RecentPublishedSit } from "@/hooks/useRecentPublishedSits";
import { cleanListingTitle } from "@/components/landing/LiveListingsStrip";
import { homeListingPlace } from "@/lib/homeListingPlace";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";

/** Jour de Paris, « 2026-12-30 ». */
export const parisDay = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });

/**
 * La période du début est passée. La vue publique rend le dernier jour de la
 * tranche du début (10, 20, fin de mois).
 */
export const hasStarted = (s: { start_date: string | null }, today = parisDay()) => !!s.start_date && s.start_date < today;

/** « Décembre 2026 ». */
export function monthLabel(value: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})/.exec(value ?? "");
  if (!m) return "";
  const text = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${m[1]}-${m[2]}-01T00:00:00Z`));
  return text.charAt(0).toLocaleUpperCase("fr") + text.slice(1);
}

/**
 * Gardes ouvertes du département puis des limitrophes, les illustrées d'abord.
 * Lot DEP7 (Jérémie, 29/12/2026) : une annonce dont la période a commencé reste
 * sur la page, après les autres, avec son mois.
 */
export function pickDepartmentSits(sits: RecentPublishedSit[], code: string | null, neighborCodes: string[], today = parisDay()): RecentPublishedSit[] {
  if (!code) return [];
  const rank = (s: RecentPublishedSit) => (s.departement_code === code ? 0 : neighborCodes.includes(s.departement_code ?? "") ? 1 : 2);
  return sits
    .filter((s) => rank(s) < 2)
    .sort((a, b) => Number(hasStarted(a, today)) - Number(hasStarted(b, today)) || rank(a) - rank(b) || Number(!!b.cover_photo_url) - Number(!!a.cover_photo_url));
}

const SHOWN = 2;

/** Lot DEP1 : bloc absent sans garde ouverte dans la zone. */
export default function DepartmentOpenSits({ sits, deptIn, code }: { sits: RecentPublishedSit[]; deptIn: string; code: string | null }) {
  if (sits.length === 0) return null;
  const shown = sits.slice(0, SHOWN);
  const here = shown.filter((s) => s.departement_code === code).length;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-sits">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-6">
        Des maisons à garder {here === 0 ? "tout près" : `${deptIn}${here === shown.length ? "" : " et à côté"}`}
      </h2>
      <ul className="grid gap-8 sm:grid-cols-2">
        {shown.map((s) => (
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
              <span className="block text-base text-muted-foreground">{hasStarted(s) ? `Annonce de ${monthLabel(s.start_date).toLocaleLowerCase("fr")}` : publicSitPeriod(s.start_date, s.end_date)}</span>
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
