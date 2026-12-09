/**
 * Lot CLE4d (09/12/2026, maquette « Profil public, cartes et timbres ») :
 * « Ses timbres » sur le profil public, facette gardien. Lecture
 * member_stamps_public : réglage « Afficher mes timbres », visibilité du
 * profil (RGPD1) et drapeau keys_enabled. Rien sans timbre.
 */
import { V2Heading } from "@/components/profile/sitter/SitterV2Sections";
import FranceStampsMap from "@/components/keys/FranceStampsMap";
import type { PublicStamp } from "@/hooks/useKeysRewards";
import { groupStamps, stampImage } from "@/lib/keysMenagerie";

export function profileStampsSummary(n: number): string {
  return n > 1
    ? `${n} communes marquées par des gardes, des coups de main ou des sorties.`
    : "1 commune marquée par une garde, un coup de main ou une sortie.";
}

export default function ProfileStamps({ stamps }: { stamps: PublicStamp[] }) {
  if (stamps.length === 0) return null;
  const groups = groupStamps(stamps);
  return (
    <section aria-labelledby="timbres" className="scroll-mt-24" data-testid="profile-stamps">
      <V2Heading id="timbres">Ses timbres</V2Heading>
      <p className="mt-1 mb-[18px] text-sm text-muted-foreground">{profileStampsSummary(stamps.length)}</p>
      <div className="rounded-[22px] border border-border bg-card px-5 py-5 md:px-8 md:py-7">
        <ul className="flex flex-wrap gap-3" aria-label="Timbres par région">
          {groups.map((g) => (
            <li key={g.region} className="flex items-center gap-2">
              {stampImage(g.region) && (
                <img src={stampImage(g.region)!} alt="" loading="lazy" width={400} height={400} className="h-[48px] w-[48px] shrink-0 object-contain" />
              )}
              <span className="text-[13.5px] leading-snug text-foreground">
                <span className="block text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#8A5D3B]">{g.label}</span>
                {g.communes.join(", ")}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <FranceStampsMap stamps={stamps} size={260} />
        </div>
      </div>
    </section>
  );
}
