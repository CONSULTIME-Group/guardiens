/**
 * Bandeau entraide du tableau de bord propriétaire (lot D1). Variante
 * propriétaire de SitterEntraideSection : le rendu gardien reste inchangé.
 *
 * Reprend aussi le contenu utile de MesCoupsDeMain (échange en cours avec
 * son action, sinon dernier échange terminé) et de MutualAidRadiusLine (rayon).
 * La découverte locale passe par le bloc commun LocalUsefulActions.
 */
import { Link } from "@/lib/router-compat";
import entraideGouache from "@/assets/illustrations/sitter-entraide-empty.webp";
import MeetupAnswer from "@/components/entraide/MeetupAnswer";
import { useMyHelpExchanges, HelpProposalsList, type HelpRow } from "@/components/dashboard/MesCoupsDeMain";
import type { HelpProposal } from "@/lib/myHelpProposals";
import { useMutualAidRadiusKm, ALERT_SETTINGS_PATH, radiusLineText } from "@/components/entraide/MutualAidRadiusLine";
import LocalUsefulActions from "@/components/dashboard/shared/LocalUsefulActions";
import { formatDateRangeFr } from "@/lib/formatDateRangeFr";
import { formatCityLabel } from "@/lib/cityLabel";
import DashEyebrow from "./DashEyebrow";

export interface EntraideMission {
  id: string;
  title?: string | null;
  city?: string | null;
  date_needed?: string | null;
}

export interface OwnerEntraideBandViewProps {
  helpersCount: number;
  helpersRadiusKm: number;
  mission?: EntraideMission | null;
  exchanges: HelpRow[];
  busyId?: string | null;
  /** Lot E19 : cancelled vrai pour l'issue « Le coup de main a été annulé ». */
  onAnswer?: (missionId: string, happened: boolean, word: string, publicOk: boolean, cancelled?: boolean) => void;
  mutualRadiusKm?: number | null;
  association?: { slug: string; name: string } | null;
  /** Lot D2 : phrase d'accroche (variante gardien). Absente : rendu propriétaire. */
  headline?: string;
  /** Lot D2 : mission d'entraide active du membre, prioritaire sur la mission proche. */
  activeMission?: ActiveMissionInput | null;
  /** Lot X3b (C-11) : propositions d'aide du membre, à suivre. */
  proposals?: HelpProposal[];
  /** Lot D3 : sur ordinateur, bouton en contour (un seul bouton plein par écran). */
  ctaTone?: "primary" | "outline";
}

/** Lot X3b (C-04) : adresse (projet ou besoin) et propositions en attente, quand elles sont connues. */
export type ActiveMissionInput = EntraideMission & { status?: string | null; path?: string | null; pendingCount?: number | null };

const MISSION_STATUS: Record<string, string> = {
  open: "Ouverte aux réponses",
  in_progress: "En cours",
  completed: "Terminée",
  closed: "Fermée",
};

const dateWithYear = (d?: string | null) => formatDateRangeFr(d, null)?.replace(/^le /, "") ?? null;

export function OwnerEntraideBandView({
  helpersCount,
  helpersRadiusKm,
  mission,
  exchanges,
  busyId,
  onAnswer,
  mutualRadiusKm,
  headline,
  activeMission,
  proposals = [],
  ctaTone = "primary",
}: OwnerEntraideBandViewProps) {
  const ongoing = exchanges.find((r) => r.status === "in_progress") ?? null;
  const lastDone = ongoing ? null : exchanges.find((r) => r.status === "completed") ?? null;
  const helpersSentence = helpersCount > 0
    ? `${helpersCount} personne${helpersCount > 1 ? "s sont prêtes" : " est prête"} à aider à moins de ${helpersRadiusKm} km.`
    : null;
  const pending = activeMission?.pendingCount ?? 0;
  const activeMeta = activeMission
    ? [
        activeMission.city ? formatCityLabel(activeMission.city) : null,
        activeMission.status ? MISSION_STATUS[activeMission.status] ?? null : null,
        pending > 0 ? `${pending} proposition${pending > 1 ? "s" : ""} à lire` : null,
      ].filter(Boolean).join(" · ")
    : "";
  const missionMeta = mission
    ? [mission.city ? formatCityLabel(mission.city) : null, dateWithYear(mission.date_needed)].filter(Boolean).join(" · ")
    : "";

  return (
    <section
      aria-label="L'entraide, tout près"
      data-testid="owner-entraide-band"
      className="flex flex-col md:flex-row gap-[22px] p-[22px] md:px-[28px] md:py-[26px]"
      style={{ backgroundColor: "hsl(var(--secondary) / 0.08)", borderRadius: "20px" }}
    >
      <img
        src={entraideGouache}
        alt=""
        width={128}
        height={128}
        loading="lazy"
        decoding="async"
        className="w-full h-[140px] md:w-[128px] md:h-[128px] object-cover shrink-0"
        style={{ borderRadius: "14px" }}
      />
      <div className="min-w-0 flex-1">
        <DashEyebrow>L'entraide, tout près</DashEyebrow>
        {headline ? (
          <>
            <p className="font-heading text-foreground mt-[8px] text-[19px] md:text-[21px] font-semibold leading-snug">{headline}</p>
            <p className="text-muted-foreground mt-[8px] text-[13.5px] leading-relaxed">
              {helpersSentence ? `${helpersSentence} ` : ""}Un service contre un service : un café, des œufs du jardin, un coup de main en retour.
            </p>
          </>
        ) : (
          <>
            {helpersCount > 0 && (
              <p className="font-heading text-foreground mt-[8px] text-[19px] md:text-[21px] font-semibold leading-snug">
                {helpersCount} personne{helpersCount > 1 ? "s sont prêtes" : " est prête"} à aider à moins de {helpersRadiusKm} km.
              </p>
            )}
            <p className="text-muted-foreground mt-[8px] text-[13.5px] leading-relaxed">
              Un service contre un service : un café, des œufs du jardin, un coup de main en retour.
            </p>
          </>
        )}

        {activeMission && (
          <div className="mt-[14px] flex flex-col sm:flex-row sm:items-center gap-[14px] rounded-[14px] bg-card px-[16px] py-[12px]" data-testid="entraide-active-mission">
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-[14px] font-semibold">{activeMission.title || "Votre demande d'entraide"}</p>
              {activeMeta && <p className="text-muted-foreground text-[12.5px] mt-[2px]">{activeMeta}</p>}
            </div>
            <Link
              to={activeMission.path || `/petites-missions/${activeMission.id}`}
              className="shrink-0 inline-flex items-center justify-center rounded-full border border-border px-[16px] min-h-[40px] text-[13px] font-semibold text-foreground hover:bg-muted/40"
            >
              Voir les réponses
            </Link>
          </div>
        )}

        {mission && !activeMission && (
          <div className="mt-[14px] flex flex-col sm:flex-row sm:items-center gap-[14px] rounded-[14px] bg-card px-[16px] py-[12px]">
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-[14px] font-semibold">{mission.title || "Une aide à proposer"}</p>
              {missionMeta && <p className="text-muted-foreground text-[12.5px] mt-[2px]">{missionMeta}</p>}
            </div>
            <Link
              to={`/petites-missions/${mission.id}`}
              className="shrink-0 inline-flex items-center justify-center rounded-full border border-border px-[16px] min-h-[40px] text-[13px] font-semibold text-foreground hover:bg-muted/40"
            >
              Proposer mon aide
            </Link>
          </div>
        )}

        {ongoing && (
          <div className="mt-[14px] rounded-[14px] bg-card px-[16px] py-[12px]" data-testid="entraide-ongoing">
            <p className="text-foreground text-[14px] font-semibold">
              {ongoing.title}
              <span className="font-normal text-muted-foreground">
                {" "}· {ongoing.role === "owner" ? "avec" : "pour"} {ongoing.other_first_name}
              </span>
            </p>
            {ongoing.answered ? (
              <p className="text-muted-foreground text-[13px] mt-[6px]">Votre réponse est enregistrée, merci.</p>
            ) : (
              <div className="mt-[8px]">
                <p className="text-muted-foreground text-[13px] mb-[8px]">Le coup de main a eu lieu ?</p>
                <MeetupAnswer
                  otherFirstName={ongoing.other_first_name}
                  busy={busyId === ongoing.id}
                  onYes={(word, publicOk) => onAnswer?.(ongoing.id, true, word, publicOk)}
                  onNo={() => onAnswer?.(ongoing.id, false, "", false)}
                  onCancelled={() => onAnswer?.(ongoing.id, false, "", false, true)}
                  missionId={ongoing.id}
                />
              </div>
            )}
          </div>
        )}

        {proposals.length > 0 && <HelpProposalsList proposals={proposals} />}

        {lastDone && (
          <p className="mt-[14px] text-muted-foreground text-[13px]" data-testid="entraide-last-done">
            Votre dernier échange : {lastDone.title}
            {lastDone.city ? `, à ${formatCityLabel(lastDone.city)}` : ""}. Terminé.
          </p>
        )}

        <div className="mt-[22px] flex flex-col sm:flex-row sm:items-center gap-[14px]">
          <Link
            to="/petites-missions/creer"
            data-testid="entraide-band-cta"
            className={
              ctaTone === "outline"
                ? "inline-flex items-center justify-center rounded-full border border-primary bg-card text-primary px-[18px] min-h-[44px] text-[14px] font-semibold hover:bg-primary/5"
                : "inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground px-[18px] min-h-[44px] text-[14px] font-bold hover:bg-primary/90"
            }
          >
            Demander un coup de main
          </Link>
          <Link to="/petites-missions" className="text-primary text-[13px] font-semibold hover:underline underline-offset-4">
            Toutes les missions d'entraide
          </Link>
        </div>

        {typeof mutualRadiusKm === "number" && (
          <p className="mt-[14px] text-muted-foreground text-[12.5px]">
            {radiusLineText(mutualRadiusKm)}{" "}
            <Link to={ALERT_SETTINGS_PATH} className="font-semibold text-primary hover:underline underline-offset-4">Modifier</Link>
          </p>
        )}
      </div>
    </section>
  );
}

export default function OwnerEntraideBand(props: {
  helpersCount: number;
  helpersRadiusKm: number;
  mission?: EntraideMission | null;
  headline?: string;
  activeMission?: ActiveMissionInput | null;
  ctaTone?: "primary" | "outline";
}) {
  const { rows, proposals, busy, answer } = useMyHelpExchanges();
  const mutualRadiusKm = useMutualAidRadiusKm();
  return (
    <div>
      <OwnerEntraideBandView
      {...props}
      exchanges={rows}
      proposals={proposals}
      busyId={busy}
      onAnswer={(id, h, w, p, c) => void answer(id, h, w, p, c)}
      mutualRadiusKm={mutualRadiusKm}
      />
      <LocalUsefulActions />
    </div>
  );
}
