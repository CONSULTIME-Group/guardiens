/** Lot ALM13 : la bulle d'Alma, dépliée. Quatre idées en photos, puis de vraies maisons à garder en ce moment. */
import { Link } from "@/lib/router-compat";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useRecentPublishedSits, type RecentPublishedSit } from "@/hooks/useRecentPublishedSits";
import { homeCtaTarget } from "@/components/landing/homeCta";
import { homeListingPlace } from "@/lib/homeListingPlace";
import { publicSitPeriod } from "@/lib/publicOpenSits";
import { storageImageUrl } from "@/lib/storageImage";
import { currentDressing } from "@/lib/seasonDressing";
import { trackEvent } from "@/lib/analytics";
import chat from "@/assets/bulle/garder-le-chat-480.webp";
import mur from "@/assets/bulle/retaper-un-mur-480.webp";
import neige from "@/assets/bulle/deneiger-480.webp";
import potager from "@/assets/bulle/potager-480.webp";
import cartes from "@/assets/bulle/cartes-480.webp";

const HOUSES = 3;
export interface BubbleTile { key: string; label: string; img: string; to: string }
export const bubbleTiles = (winter: boolean): BubbleTile[] => [
  { key: "maison", label: "garder la maison", img: chat, to: "/sits/create" },
  { key: "aide", label: winter ? "déneiger l'allée" : "arroser le potager", img: winter ? neige : potager, to: "/petites-missions/creer" },
  { key: "chantier", label: "un chantier à plusieurs", img: mur, to: "/projets/publier" },
  { key: "sortie", label: "une partie de cartes", img: cartes, to: "/sorties/proposer" },
];

/** Les plus belles photos d'abord, un lieu connu, une maison par propriétaire. */
export function bubbleHouses(sits: RecentPublishedSit[]): RecentPublishedSit[] {
  const owners = new Set<string>();
  return [...sits]
    .filter((s) => s.cover_photo_url && s.city)
    .sort((a, b) => (b.cover_score ?? 0) - (a.cover_score ?? 0))
    .filter((s) => !owners.has(s.user_id) && !!owners.add(s.user_id))
    .slice(0, HOUSES);
}

export default function AlmaBullePanneau({ onClose }: { onClose: () => void }) {
  const { data: sits = [] } = useRecentPublishedSits();
  const houses = bubbleHouses(sits);
  const picked = (choice: string) => void trackEvent("alma_bubble_clicked", { source: "/", metadata: { choice }, transport: "beacon" });
  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent side="bottom" overlayClassName="bg-black/50 md:bg-black/20" data-testid="alma-bulle-panneau"
        className="bottom-[var(--cookie-banner-h,0px)] max-h-[92dvh] overflow-y-auto rounded-t-[28px] border-0 bg-card p-0 pb-[env(safe-area-inset-bottom)] md:left-auto md:right-7 md:mb-7 md:w-[440px] md:rounded-[28px] [&>button:last-child]:hidden">
        <div className="flex flex-col gap-4 px-5 pb-6 pt-4">
          <div className="flex items-start justify-between gap-4">
            <SheetTitle className="pt-2 font-heading text-[23px] font-semibold leading-[1.2] text-foreground">Vous cherchez quelqu'un pour…</SheetTitle>
            <SheetClose className="inline-flex min-h-[44px] shrink-0 items-center text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Fermer</SheetClose>
          </div>
          <SheetDescription className="sr-only">Quatre idées à demander près de chez vous, et des maisons à garder en ce moment.</SheetDescription>
          <ul className="grid grid-cols-2 gap-2.5">
            {bubbleTiles(currentDressing() === "hiver").map((t) => (
              <li key={t.key}>
                <Link to={homeCtaTarget(t.to, false)} onClick={() => picked(t.key)} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <img src={t.img} alt="" width={480} height={360} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 via-45% to-transparent" />
                  <span className="absolute inset-x-3 bottom-2.5 text-[16px] font-semibold leading-[1.2] text-white">{t.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          {houses.length === HOUSES && (
            <div data-testid="bulle-maisons">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-heading text-[19px] font-semibold text-foreground">Ou partir garder une maison</p>
                <Link to="/annonces" onClick={() => picked("maisons")} className="inline-flex min-h-[44px] shrink-0 items-center text-[15px] font-semibold text-primary underline underline-offset-4">Tout voir</Link>
              </div>
              <ul className="grid grid-cols-3 gap-2.5">
                {houses.map((s) => (
                  <li key={s.id} className="min-w-0">
                    <Link to={`/annonces/${s.slug || s.id}`} onClick={() => picked("maison_reelle")} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <img src={storageImageUrl(s.cover_photo_url!, { width: 240, height: 240 }) || s.cover_photo_url!} alt="" width={240} height={240} className="aspect-square w-full rounded-xl bg-muted object-cover" />
                      <span className="mt-1.5 block text-[14px] font-semibold leading-snug text-foreground">{homeListingPlace({ city: s.city, departementCode: s.departement_code, country: s.country })}</span>
                      <span className="block text-[13px] leading-snug text-muted-foreground">{publicSitPeriod(s.start_date, s.end_date)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
