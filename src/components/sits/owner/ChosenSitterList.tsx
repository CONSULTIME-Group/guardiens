/**
 * Lot SUPPR2 (25/12/2026) : « Avec qui la garde se fait-elle ? », liste commune
 * à la fenêtre « Supprimer l'annonce » et au geste d'Alma. Un toucher confirme
 * la garde par le chemin unique (useAcceptApplication).
 */
import { avatarImageUrl } from "@/lib/storageImage";
import { ACCEPT_UNDO_LINE, otherCandidatesNotice } from "@/lib/acceptCopy";
import type { PlatformCandidate } from "@/lib/platformCandidates";

export const CHOSEN_SITTER_COPY = {
  question: "Avez-vous choisi votre gardien ?",
  yes: "Oui, je l'ai choisi sur Guardiens",
  no: "Non, je retire mon annonce",
  pick: "Avec qui la garde se fait-elle ?",
  confirm: "Confirmer la garde",
  confirming: "Confirmation…",
} as const;

/** « 3 personnes ont candidaté à votre garde du 6 au 21 février 2027. » */
export const candidatesCountLine = (n: number, dates?: string | null) =>
  `${n === 1 ? "Une personne a" : `${n} personnes ont`} candidaté à votre garde${dates ? ` ${dates}` : ""}.`;

/** Ce que déclenche le choix : garde confirmée, autres candidats prévenus s'il y en a, retour d'une heure. */
export const chosenSitterNotice = (n: number) =>
  ["Choisissez la personne retenue : la garde est confirmée.", n > 1 ? otherCandidatesNotice() : "", ACCEPT_UNDO_LINE].filter(Boolean).join(" ");

export const CandidateAvatar = ({ c }: { c: PlatformCandidate }) =>
  c.avatarUrl ? (
    <img src={avatarImageUrl(c.avatarUrl, 80)} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" loading="lazy" />
  ) : (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-foreground" aria-hidden="true">
      {c.firstName.charAt(0).toUpperCase()}
    </span>
  );

interface Props {
  people: PlatformCandidate[];
  /** Personne dont la confirmation est en cours. */
  confirmingId: string | null;
  onPick: (c: PlatformCandidate) => void;
}

const ChosenSitterList = ({ people, confirmingId, onPick }: Props) => (
  <ul className="space-y-2" data-testid="chosen-sitter-list">
    {people.map((c) => (
      <li key={c.sitterId}>
        <button
          type="button"
          disabled={!!confirmingId}
          onClick={() => onPick(c)}
          className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          <CandidateAvatar c={c} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-foreground">{c.firstName}</span>
            {c.city && <span className="block text-sm text-muted-foreground">{c.city}</span>}
          </span>
          <span className="text-sm font-medium text-primary">
            {confirmingId === c.sitterId ? CHOSEN_SITTER_COPY.confirming : CHOSEN_SITTER_COPY.confirm}
          </span>
        </button>
      </li>
    ))}
  </ul>
);

export default ChosenSitterList;
