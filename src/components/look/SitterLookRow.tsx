import { Link } from "@/lib/router-compat";
import { ChevronRight } from "lucide-react";
import { GradeShort } from "@/components/keys/GradeInfo";
import AffinityRing from "@/components/matching/AffinityRing";
import type { AffinityResult } from "@/lib/affinityScore";
import { publicFirstName } from "@/lib/displayName";
import { avatarImageUrl } from "@/lib/storageImage";
import { sanitizeBioForCard } from "@/lib/sanitizeBio";
import { cardQuote } from "@/lib/cardFacts";
import { sitterCardLine } from "@/lib/sitterDistinctLine";

/**
 * Lot LIS7 (14/12/2026, maquette « Gardiens · après » du canevas v5, « Ok go tout » de Jérémie) :
 * au téléphone avec l'allure, un gardien tient sur une ligne : photo ronde, prénom, lieu,
 * une phrase de sa présentation, grade. La fiche complète reste sur le profil.
 */
export function sitterLookPlace(sitter: any, city: string): string {
  const profile = sitter?.profile;
  const sameCity = sitter?._dist === 0 || (!!city && !!profile?.city && String(profile.city).toLowerCase() === city.toLowerCase());
  const dist = !sameCity && sitter?._dist != null && sitter._dist !== Infinity ? `à ${sitter._dist} km` : null;
  return [profile?.city, dist].filter(Boolean).join(" · ");
}

export function sitterLookLine(sitter: any): string {
  return cardQuote(sanitizeBioForCard(sitter?.profile?.bio), 90) || sitterCardLine(sitter, { omitSitsAndReviews: true }) || "";
}

export default function SitterLookRow({
  sitter,
  photo,
  city,
  gradeLevel,
  affinity,
  last = false,
}: {
  sitter: any;
  photo?: string | null;
  city: string;
  gradeLevel?: number | null;
  affinity?: AffinityResult | null;
  last?: boolean;
}) {
  const firstName = publicFirstName(sitter?.profile?.first_name) || "Gardien";
  const place = sitterLookPlace(sitter, city);
  const line = sitterLookLine(sitter);
  return (
    <Link
      to={`/gardiens/${sitter.user_id}`}
      data-testid="sitter-look-row"
      className={`flex items-start gap-3.5 py-4 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${last ? "" : "border-b border-border"}`}
    >
      {photo ? (
        <img src={avatarImageUrl(photo, 128)} alt="" loading="lazy" decoding="async" width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover" />
      ) : (
        <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary">
          {firstName.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-heading text-[20px] font-semibold leading-tight">{firstName}</span>
        {place && <span className="text-[16px] text-muted-foreground">{place}</span>}
        {line && <span className="text-[17px] leading-snug">{line}</span>}
        <GradeShort level={gradeLevel} className="mt-0.5" />
      </span>
      {affinity ? (
        <span className="shrink-0 self-center">
          <AffinityRing score={affinity.sortScore} result={affinity} size={44} />
        </span>
      ) : (
        <ChevronRight className="h-[22px] w-[22px] shrink-0 self-center text-muted-foreground" aria-hidden="true" />
      )}
    </Link>
  );
}
