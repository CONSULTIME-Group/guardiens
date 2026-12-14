import { avatarImageUrl } from "@/lib/storageImage";
import { petSpeciesLabel } from "@/lib/petLabels";
import VerifiedBadge from "@/components/profile/VerifiedBadge";

/**
 * Lot LIS8b (14/12/2026, recette en ligne de LIS8 dans la session de Jérémie) : la fiche vue par
 * un membre connecté (/sits/:id) reçoit en haut, comme la fiche publique, le mot du propriétaire et
 * les animaux en photos rondes. Le détail de chaque animal reste dans « Tout sur la garde ».
 */
type PetLite = { id?: string; name: string; species?: string | null; photo_url?: string | null };

export function firstLine(x?: string | null): string {
  return (x ?? "").trim().split(/\n+/)[0] ?? "";
}

export default function SitLookOwnerPets({
  ownerName,
  avatarUrl,
  verified,
  quote,
  pets,
}: {
  ownerName: string;
  avatarUrl?: string | null;
  verified?: boolean;
  quote: string;
  pets: PetLite[];
}) {
  return (
    <div className="mb-5 flex flex-col gap-5" data-testid="sit-look-owner-pets">
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
        {avatarUrl ? (
          <img src={avatarImageUrl(avatarUrl, 96)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-lg font-semibold text-foreground">
            {ownerName.charAt(0)}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="m-0 flex items-center gap-2 text-[17px] font-semibold text-foreground">{ownerName}{verified && <VerifiedBadge />}</p>
          {quote && <p className="m-0 font-heading text-[18px] italic leading-snug text-foreground">«{" "}{quote}{" "}»</p>}
        </div>
      </div>
      {pets.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <p className="m-0 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">{pets.length === 1 ? "L'animal" : "Les animaux"}</p>
          <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
            {pets.map((pet, i) => (
              <li key={pet.id ?? `${pet.name}-${i}`} className="flex w-[84px] flex-col items-center gap-1.5">
                {pet.photo_url ? (
                  <img src={avatarImageUrl(pet.photo_url, 144)} alt="" loading="lazy" className="h-[72px] w-[72px] rounded-full object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/10 font-heading text-2xl font-semibold text-primary">{pet.name.charAt(0).toUpperCase()}</span>
                )}
                <span className="text-[17px] font-semibold text-foreground">{pet.name}</span>
                <span className="text-[14px] text-muted-foreground">{petSpeciesLabel(pet.species ?? null) ?? ""}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
