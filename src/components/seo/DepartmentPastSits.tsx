import { monthLabel } from "@/components/seo/DepartmentOpenSits";
import { usePastSits, type PastSit } from "@/hooks/usePastSits";
import { cityAt } from "@/lib/cityGrammar";
import { homeCityDisplay, homeListingArea } from "@/lib/homeListingPlace";
import { storageImageSrcSet, storageImageUrl } from "@/lib/storageImage";

const SHOWN = 3;

/** Gardes passées du département puis des limitrophes, les plus récentes d'abord. */
export function pickPastSits(sits: PastSit[], code: string | null, neighborCodes: string[]): PastSit[] {
  if (!code) return [];
  const near = (s: PastSit) => neighborCodes.includes(s.departement_code ?? "");
  return [...sits.filter((s) => s.departement_code === code), ...sits.filter(near)].slice(0, SHOWN);
}

/** Lot DEP7 : la preuve que des gardes ont lieu, au mois près. Le titre d'une annonce porte parfois ses dates : la commune le remplace. Pas de lien : la page d'une annonce terminée affiche ses dates exactes et reste hors index. Bloc absent sans garde passée dans la zone. */
export default function DepartmentPastSits({ code, neighborCodes, deptIn }: { code: string | null; neighborCodes: string[]; deptIn: string }) {
  const { data = [] } = usePastSits();
  const sits = pickPastSits(data, code, neighborCodes);
  if (sits.length === 0) return null;
  const here = sits.filter((s) => s.departement_code === code).length;
  const title = here === 0 ? "Des gardes ont eu lieu tout près" : `Des gardes ont eu lieu ${deptIn}${here === sits.length ? "" : " et à côté"}`;
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 md:py-12 border-t border-border" data-testid="department-past-sits">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-6">
        {title}
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sits.map((s) => (
          <li key={s.id} className="flex gap-4">
            {s.cover_photo_url && (
              <img
                src={storageImageUrl(s.cover_photo_url, { width: 200, height: 200 }) || s.cover_photo_url}
                srcSet={storageImageSrcSet(s.cover_photo_url, [200, 400], 75, 1)}
                sizes="96px"
                alt=""
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
                className="h-24 w-24 shrink-0 rounded-2xl bg-muted object-cover"
              />
            )}
            <span className="min-w-0">
              <span className="line-clamp-2 font-heading text-lg font-bold leading-snug text-foreground">Garde {cityAt(homeCityDisplay(s.city))}</span>
              <span className="block text-base text-foreground/80">{homeListingArea({ departementCode: s.departement_code, country: s.country })}</span>
              <span className="block text-base text-muted-foreground">Garde passée, {monthLabel(s.month).toLocaleLowerCase("fr")}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
