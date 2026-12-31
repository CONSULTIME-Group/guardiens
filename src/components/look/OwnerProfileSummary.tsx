import ProfilePhoto from "@/components/photo/ProfilePhoto";
import { Link } from "@/lib/router-compat";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { petNamesLine } from "@/lib/lookDashboard";
import { identityCtaHref } from "@/lib/identityCta";
import { formatFirstName } from "@/lib/formatFirstName";

/**
 * Lot LIS6 (14/12/2026, maquettes « Profil · après (sommaire) » et « Vos animaux · après »
 * de la section v5 du canevas https://claude.ai/artifact/LGSuGz8vnMmcFQ4nk7guZo, « Oui » de Jérémie) :
 * au téléphone, avec l'allure « pinceau », le profil propriétaire s'ouvre sur un sommaire.
 * Chaque rubrique ouvre son propre écran (?section=…), avec un retour « Mon profil ».
 */
export const PROFILE_SECTION_TITLES: Record<string, string> = {
  identity: "Vous",
  housing: "Votre logement",
  animals: "Vos animaux",
  rules: "Ce que vous attendez",
  communication: "L'accueil du gardien",
  skills: "Vos savoir-faire",
  gallery: "Photos de la maison",
};

const SECTION_SUBS: Record<string, string> = {
  identity: "Photo, prénom, présentation",
  housing: "Type de logement, environnement",
  rules: "Rythme, règles, gardien idéal",
  communication: "Remise des clés, nouvelles, guide de la maison",
  skills: "Ce que vous proposez aux gens du coin",
};

/** Phrase d'une rubrique : ce qui manque, sinon ce qu'elle contient. */
export function summarySub(id: string, missing: string[], ctx: { petNames: string[]; galleryCount: number }): string {
  if (missing.length > 0) return `À compléter : ${missing.slice(0, 2).join(", ").toLowerCase()}`;
  if (id === "animals") return petNamesLine(ctx.petNames) || "Ajoutez vos animaux";
  if (id === "gallery") return ctx.galleryCount > 0 ? `${ctx.galleryCount} ${ctx.galleryCount > 1 ? "photos" : "photo"}` : "Ajoutez des photos";
  return SECTION_SUBS[id] ?? "";
}

/** Lot LIS16 (14/12/2026) : le profil gardien reçoit le même sommaire au téléphone. */
export const SITTER_PROFILE_SECTION_TITLES: Record<string, string> = {
  identity: "Vous",
  sitter: "Votre façon de garder",
  experience: "Les animaux que vous gardez",
  mobility: "Où et quand vous gardez",
  gallery: "Vos gardes en photos",
  experiences: "Vos expériences ailleurs",
  skills: "Vos savoir-faire",
};

const SITTER_SECTION_SUBS: Record<string, string> = {
  identity: "Photo, prénom, présentation",
  sitter: "Votre rythme, vos préférences",
  experience: "Espèces, expérience, animaux déjà gardés",
  mobility: "Vos lieux, vos durées, vos envies",
  experiences: "Gardes faites hors de Guardiens",
  skills: "Coups de main, soins particuliers, formations",
};

export function sitterSummarySub(id: string, missing: string[], ctx: { galleryCount: number }): string {
  if (missing.length > 0) return `À compléter : ${missing.slice(0, 2).join(", ").toLowerCase()}`;
  if (id === "gallery") return ctx.galleryCount > 0 ? `${ctx.galleryCount} ${ctx.galleryCount > 1 ? "photos" : "photo"}` : "Ajoutez des photos de vos gardes";
  return SITTER_SECTION_SUBS[id] ?? "";
}

export interface SummarySection {
  id: string;
  complete: boolean;
  optional?: boolean;
  missingLabels: string[];
}

export function OwnerProfileSummary({
  firstName,
  city,
  avatarUrl,
  onSavePhoto,
  score,
  sections,
  petNames,
  galleryCount,
  publicUrl,
  onOpen,
  identityVerified = true,
  role = "owner",
}: {
  firstName: string;
  city: string;
  avatarUrl?: string | null;
  /** Lot PHOTO7 : enregistre la photo cadrée, rend son adresse. */
  onSavePhoto: (file: File) => Promise<string | null>;
  score: number;
  sections: SummarySection[];
  petNames: string[];
  galleryCount: number;
  publicUrl: string;
  onOpen: (id: string) => void;
  /** Lot PRF1 : au téléphone, la vérification n'avait aucun chemin depuis le profil. */
  identityVerified?: boolean;
  /** Lot LIS16 : « sitter » pour le profil gardien (titres, phrases, public qui regarde). */
  role?: "owner" | "sitter";
}) {
  const sitter = role === "sitter";
  const titles = sitter ? SITTER_PROFILE_SECTION_TITLES : PROFILE_SECTION_TITLES;
  const subFor = (s: SummarySection) => sitter ? sitterSummarySub(s.id, s.missingLabels, { galleryCount }) : summarySub(s.id, s.missingLabels, { petNames, galleryCount });
  // Recette LIS6 : une rubrique sans rien qui manque au score compte comme faite (le score et le sommaire disent la même chose).
  const isDone = (s: SummarySection) => s.complete || (!s.optional && s.missingLabels.length === 0);
  const todo = sections.filter((s) => !s.optional && !isDone(s)).length;
  const name = formatFirstName(firstName);
  const status = todo === 0 ? (score >= 100 ? "profil complet" : "l'essentiel est rempli") : `${todo} ${todo > 1 ? "rubriques" : "rubrique"} à compléter`;
  return (
    <div className="flex flex-col gap-4 px-1 pb-10" data-testid="owner-profile-summary">
      <div className="flex flex-col items-center gap-3 pt-1 text-center">
        <ProfilePhoto url={avatarUrl} width={152} surface={sitter ? "sitter_profile" : "owner_profile"} onSave={onSavePhoto} />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="m-0 font-heading text-[26px] font-semibold leading-tight">{name || "Mon profil"}</h1>
          <span className="text-[16px] text-muted-foreground">
            {[city, status].filter(Boolean).join(" · ")}
            <span className="sr-only">, {score} %</span>
          </span>
        </div>
      </div>
      <Link to={publicUrl} className="flex min-h-[44px] items-center justify-center text-[17px] font-semibold text-primary underline underline-offset-4">
        {sitter ? "Voir mon profil comme les propriétaires" : "Voir mon profil comme les gardiens"}
      </Link>
      <section aria-labelledby="profil-rubriques">
        <h2 id="profil-rubriques" className="m-0 mb-0.5 text-[14px] font-bold uppercase tracking-[0.12em] text-[#8A5D3B]">
          Vos rubriques
        </h2>
        <ul className="m-0 list-none p-0">
          {sections.map((s, i) => {
            const done = isDone(s);
            const flag = !s.optional && !done;
            return (
              <li key={s.id} className={i < sections.length - 1 ? "border-b border-border" : undefined}>
                <button
                  type="button"
                  onClick={() => onOpen(s.id)}
                  data-testid={`profile-summary-${s.id}`}
                  className="flex min-h-[72px] w-full items-center gap-3.5 py-2 text-left"
                >
                  <span
                    aria-hidden="true"
                    className={
                      flag
                        ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBEBD3] text-[15px] font-bold text-[#8A5D3B]"
                        : done
                        ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                        : "h-7 w-7 shrink-0 rounded-full border border-border"
                    }
                  >
                    {flag ? "!" : done ? <Check className="h-4 w-4" /> : null}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[18px] font-semibold text-foreground">{titles[s.id] ?? s.id}</span>
                    <span className="text-[16px] leading-snug text-muted-foreground">{subFor(s)}</span>
                  </span>
                  <ChevronRight className="h-[22px] w-[22px] shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {!identityVerified && (
        <Link
          to={identityCtaHref("profile_summary")}
          data-testid="profile-summary-verify"
          className="flex min-h-[72px] items-center gap-3.5 rounded-2xl border border-border bg-card px-4 py-3"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[18px] font-semibold text-foreground">Vérifier votre identité</span>
            <span className="text-[16px] leading-snug text-muted-foreground">Votre pièce s'envoie depuis les paramètres</span>
          </span>
          <ChevronRight className="h-[22px] w-[22px] shrink-0 text-muted-foreground" aria-hidden="true" />
        </Link>
      )}
      <p className="m-0 text-[16px] leading-relaxed text-muted-foreground">Une rubrique à la fois : vous touchez, vous complétez, vous revenez ici.</p>
    </div>
  );
}

/** En-tête d'une rubrique au téléphone : retour « Mon profil », titre de la tâche. */
export function ProfileSectionHeader({ id, onBack, role = "owner" }: { id: string; onBack: () => void; role?: "owner" | "sitter" }) {
  const titles = role === "sitter" ? SITTER_PROFILE_SECTION_TITLES : PROFILE_SECTION_TITLES;
  return (
    <div className="mb-4 flex flex-col gap-2" data-testid="profile-section-header">
      <button type="button" onClick={onBack} className="-ml-2 flex min-h-[48px] w-fit items-center gap-1 px-2 text-[17px] font-semibold text-foreground">
        <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        Mon profil
      </button>
      <h1 className="m-0 font-heading text-[28px] font-semibold leading-tight">{titles[id] ?? id}</h1>
    </div>
  );
}
