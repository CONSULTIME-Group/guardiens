/**
 * <AlmaFirstMeeting />, moment d'accueil unique où Alma se présente sur
 * le dashboard. S'affiche UNE seule fois par utilisateur (flag serveur
 * `profiles.alma_first_meeting_seen`), puis plus jamais.
 *
 * Priorité : quand ce moment est actif, on désactive les whispers proactifs
 * (usage_nudge, cultural_fact) sur le dashboard, via le prop `enabled` des
 * hooks côté OwnerDashboard / SitterDashboard.
 *
 * Voix persona : phrases courtes, "je", vouvoiement, aucun mot proscrit,
 * pas d'emoji, pas de tiret cadratin. CTA principal actionnable obligatoire.
 */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useAlma } from "@/contexts/AlmaContext";
import { AlmaAvatarAnimated } from "./AlmaAvatarAnimated";
import { type AlmaMood } from "./AlmaAvatar";
import { useAlmaEvolution } from "@/hooks/useAlmaEvolution";
import { trackEvent } from "@/lib/analytics";
import { resolveAlmaCtaHref, type AlmaCtaAction } from "@/lib/alma/cta-actions";


type Role = "owner" | "sitter";

interface Copy {
  body: string;
  primaryLabel: string;
  primaryAction: Extract<AlmaCtaAction, "draft_sit" | "complete_profile">;
}

const COPY: Record<Role, Copy> = {
  owner: {
    body:
      "Bonjour, je suis Alma. Un petit bichon frisé tout blanc, arrivée de Córdoba en Argentine. Je vous accompagne ici : je vous guide et je prépare vos annonces. Pour commencer, décrivez une absence en une phrase. Je m'occupe du brouillon, vous relisez.",
    primaryLabel: "Décrire mon absence",
    primaryAction: "draft_sit",
  },
  sitter: {
    body:
      "Bonjour, je suis Alma. Un petit bichon frisé tout blanc, arrivée de Córdoba en Argentine. Je vous accompagne ici : je vous signale les gardes et je vous aide à bien vous présenter. Pour commencer, complétez votre profil. C'est ce qui fait le plus remonter vos candidatures.",
    primaryLabel: "Compléter mon profil",
    primaryAction: "complete_profile",
  },
};

interface Props {
  role: Role;
  onDone: () => void;
  /** Lot L0 : appelé une fois à l'affichage, la rencontre est enregistrée. */
  onSeen?: () => void;
  /** Lots L4 et L7 : sous le récit, sur téléphone, le bouton passe en contour (un seul bouton plein par écran). */
  primaryVariant?: "default" | "outline";
}

export function AlmaFirstMeeting({ role, onDone, onSeen, primaryVariant = "default" }: Props) {
  const navigate = useNavigate();
  const { claimProactiveSurface, releaseProactiveSurface } = useAlma();
  const { data: evolution } = useAlmaEvolution();
  const seenFiredRef = useRef(false);
  const copy = COPY[role];
  const [mood, setMood] = useState<AlmaMood>("happy");


  // Verrou : FirstMeeting claim la surface au montage, la garde jusqu'au démontage.
  // Priorité maximale : déloge tout whisper ou WelcomeBack déjà en place.
  useEffect(() => {
    claimProactiveSurface("first_meeting");
    return () => {
      releaseProactiveSurface("first_meeting");
    };
  }, [claimProactiveSurface, releaseProactiveSurface]);

  useEffect(() => {
    if (seenFiredRef.current) return;
    seenFiredRef.current = true;
    onSeen?.();
    try {
      void trackEvent("alma_dashboard_first_meeting_seen", {
        metadata: { role },
      });
    } catch {
      /* silent */
    }
  }, [role, onSeen]);

  useEffect(() => {
    const t = setTimeout(() => setMood("idle"), 800);
    return () => clearTimeout(t);
  }, []);

  const handlePrimary = () => {
    try {
      void trackEvent("alma_first_meeting_cta_clicked", {
        metadata: { role, cta_action: copy.primaryAction },
      });
    } catch {
      /* silent */
    }
    onDone();
    const href = resolveAlmaCtaHref(copy.primaryAction);
    if (href) navigate(href);
  };

  const handleLater = () => {
    onDone();
  };

  return (
    <div className="mb-4 relative rounded-2xl border border-primary/20 bg-card text-card-foreground p-5 md:p-6">
      <button
        type="button"
        onClick={handleLater}
        className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition"
        aria-label="Masquer Alma"
      >
        <span className="text-lg leading-none" aria-hidden="true">×</span>
      </button>
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 pr-10">
        <div className="shrink-0 relative inline-flex items-center justify-center">
          <AlmaAvatarAnimated
            size={160}
            mood={mood === "attention" ? "attentive" : (mood as any)}
            stage={evolution?.stage}
            showHalo
          />
        </div>

        <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary/80">
              Alma
            </span>
            {/* Lot A4 : transparence IA (règlement européen sur l'IA, article 50). */}
            <span className="ml-2 text-[10px] text-muted-foreground" data-testid="alma-first-meeting-ai">
              Compagne IA de Guardiens
            </span>
            <p className="text-base font-semibold text-foreground leading-snug mt-0.5">
              Bonjour, je suis Alma.
            </p>
          </div>
          <p className="text-sm text-foreground/90 leading-relaxed">{copy.body}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            <Button size="sm" variant={primaryVariant} onClick={handlePrimary}>
              {copy.primaryLabel}
            </Button>
            <Button size="sm" variant="ghost" onClick={handleLater}>
              Plus tard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlmaFirstMeeting;
