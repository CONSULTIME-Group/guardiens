/**
 * Lot SAIS2 (13/12/2026, maquette Claude Design « v3 », « Go » de Jérémie) :
 * carte « Cet hiver » de l'espace membre, sous l'accueil des deux tableaux de
 * bord. Elle porte la saison là où le membre arrive et pousse l'action de son
 * rôle : les gardes ouvertes pour un gardien, la publication pour un
 * propriétaire. Au téléphone, où l'accueil est le récit (lot L7, sans gouache),
 * la carte s'ouvre sur la gouache d'hiver ; à l'ordinateur la gouache est déjà
 * dans la carte d'accueil, la carte montre les skis. Thème clair seulement.
 * Ne rend rien hors saison.
 */
import { useState } from "react";
import { isLookOn, pinceauProps } from "@/lib/lookPreview";
import { Link } from "@/lib/router-compat";
import { trackEvent } from "@/lib/analytics";
import { HeroSnowdrift, SnowLayer } from "@/components/season/HeroSnow";
import { currentDressing, SEASON_ART, SEASON_COCKPIT_ART, SEASON_MEMBER_CARD } from "@/lib/seasonDressing";

interface Props {
  role: "sitter" | "owner";
  /** Vrai à l'ordinateur : la gouache est déjà dans la carte d'accueil. */
  desktop?: boolean;
  className?: string;
}

export function SeasonMemberCard({ role, desktop = false, className = "" }: Props) {
  const [dressing] = useState(() => currentDressing());
  if (!dressing) return null;
  // Lot LIS1c : avec l'allure « pinceau », au téléphone, la carte du propriétaire rejoint la carte d'accueil
  // (même geste, « Publier ») : une seule invitation, givrée, au lieu de deux.
  if (isLookOn() && !desktop) return null; // Lot LIS3 : au téléphone, une seule carte pour les deux rôles
  const copy = SEASON_MEMBER_CARD[dressing];
  const card = copy[role];
  const gouache = SEASON_COCKPIT_ART[dressing][role === "owner" ? "owner" : "sitterAvailable"];
  const skis = SEASON_ART[dressing].skis;
  return (
    <aside
      data-testid="season-member-card"
      data-season-card={role}
      aria-label={copy.eyebrow}
      data-look-card="givre"
      className={`overflow-hidden rounded-[20px] border border-[hsl(204_18%_87%)] bg-[hsl(204_30%_96%)] dark:hidden ${className}`}
    >
      {!desktop && (
        <div className="relative h-[132px] overflow-hidden">
          <img
            src={gouache}
            alt=""
            aria-hidden="true"
            width={480}
            height={480}
            loading="lazy"
            decoding="async"
            data-testid="season-member-gouache"
            className="block h-full w-full object-cover"
          />
          <SnowLayer count={12} seed={role === "owner" ? 11 : 5} fall="150px" testId="season-member-snow" />
          <HeroSnowdrift season={dressing} className="h-[46px]" />
        </div>
      )}
      <div className="flex items-center gap-[14px] p-[20px] md:px-[28px] md:py-[22px]">
        <div className="min-w-0 flex-1">
          <p className="m-0 font-body text-[12px] font-semibold uppercase tracking-[0.14em] text-[hsl(203_24%_38%)]">{copy.eyebrow}</p>
          <h2 className="m-0 mt-[6px] font-heading text-[20px] font-semibold leading-[1.2] text-foreground md:text-[22px]">{card.title}</h2>
          {card.text && <p className="m-0 mt-[6px] font-body text-[15px] leading-snug text-foreground/80">{card.text}</p>}
          <Link
            to={card.cta.to}
            onClick={() => void trackEvent("season_card_clicked", { metadata: { season: dressing, role, target: card.cta.to } })}
            data-testid="season-member-cta"
            {...(role === "owner" ? pinceauProps(card.cta.label) : {})}
            className={
              role === "owner"
                ? "mt-[12px] inline-flex min-h-[44px] items-center rounded-full bg-primary px-[20px] font-body text-[15px] font-semibold text-primary-foreground hover:brightness-95"
                : "mt-[4px] inline-flex min-h-[44px] items-center font-body text-[15px] font-semibold text-primary underline underline-offset-4"
            }
          >
            {card.cta.label}
          </Link>
        </div>
        <img
          src={skis.src}
          alt=""
          aria-hidden="true"
          width={skis.width}
          height={skis.height}
          loading="lazy"
          decoding="async"
          className="pointer-events-none h-[104px] w-auto flex-none select-none"
        />
      </div>
    </aside>
  );
}
