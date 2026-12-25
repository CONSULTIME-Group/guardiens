/**
 * Lot ENQ5 (25/12/2026, demande de Jérémie) : l'invitation à suivre Guardiens,
 * sur l'écran de merci des deux enquêtes. Elle vient après la dernière réponse :
 * un lien qui sort du site dès l'accueil ferait perdre des réponses.
 * Liens discrets, l'action peinte de l'écran reste la seule.
 */
import { SOCIAL_LINKS } from "@/data/socialLinks";
import { SocialIcon } from "@/components/share/SocialIcon";
import { trackEvent } from "@/lib/analytics";
import { SURVEY_COPY } from "@/lib/memberSurvey";

/** Les quatre comptes demandés par Jérémie. */
const FOLLOW = SOCIAL_LINKS.filter((s) => s.name !== "Facebook");

export function SurveySocials({ source }: { source: "membre" | "public" }) {
  return (
    <div className="flex flex-col items-center gap-1 md:items-start" data-testid="survey-socials">
      <p className="text-center text-[16px] leading-[1.45] text-[#453F38] md:text-left">
        <span className="font-heading text-[19px] italic text-[#8A5D3B]">{SURVEY_COPY.socialsTitle}</span>
        <br />
        {SURVEY_COPY.socialsBody}
      </p>
      <ul aria-label="Guardiens sur les réseaux sociaux" className="flex items-start gap-1 md:-ml-3">
        {FOLLOW.map((s) => (
          <li key={s.name}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.label} (nouvel onglet)`}
              onClick={() => void trackEvent("survey_social_clicked", { metadata: { network: s.name, source } })}
              data-testid={`survey-social-${s.name.toLowerCase()}`}
              className="flex min-h-[56px] w-[74px] flex-col items-center justify-center gap-1 rounded-[14px] text-[13.5px] font-medium text-[#235741] hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SocialIcon name={s.name} className="h-[22px] w-[22px]" />
              {s.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
