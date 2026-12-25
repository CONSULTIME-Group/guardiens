/**
 * Lots ALM11 puis ALM12 (25/12/2026) : /commencer, la conversation d'Alma sur sa
 * propre page (lien partagé, bouton ouvert dans un nouvel onglet). Sur l'accueil,
 * elle s'ouvre sur place : src/components/visitor/AlmaPrepSheet.tsx.
 */
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "@/lib/router-compat";
import PageMeta from "@/components/PageMeta";
import AlmaPrep from "@/components/visitor/AlmaPrep";
import { useFeatureFlag } from "@/hooks/useFeatureFlag";
import { VISITOR_PREP_FLAG, VISITOR_PREP_PATH, isPrepKind, readPrepAnswers } from "@/lib/visitorPrep";
import type { PrepStart } from "@/lib/homeInvite";
import peek from "@/assets/aquarelles/alma-penchee-264.webp";

export default function VisitorPrepPage() {
  const [params] = useSearchParams();
  const flag = useFeatureFlag(VISITOR_PREP_FLAG);
  // Lu une fois : pendant le chargement de l'inscription, l'adresse change sous cette page.
  const [first] = useState<{ trial: boolean; start: PrepStart | null }>(() => {
    const kind = params.get("envie");
    return { trial: params.get("alma") === "1", start: isPrepKind(kind) ? { kind, answers: readPrepAnswers(kind, params) } : null };
  });
  // Réglage éteint : l'inscription ordinaire. ?alma=1 garde l'écran pour l'essai.
  if (!flag.loading && !flag.enabled && !first.trial) return <Navigate to="/inscription" replace />;
  return (
    <div className="min-h-screen bg-background px-3 pb-10 pt-8 md:pt-16" data-testid="visitor-prep">
      <PageMeta title="Alma prépare votre annonce | Guardiens" description="Une maison à garder, un coup de main, une sortie : l'annonce s'écrit avec vous." path={VISITOR_PREP_PATH} noindex />
      <main id="main-content" className="mx-auto w-full max-w-[520px]">
        <h1 className="sr-only">Votre annonce, écrite avec Alma</h1>
        <img src={peek} alt="" width={264} height={254} className="ml-6 h-auto w-[112px]" />
        <div className="rounded-[28px] border border-border bg-card">
          <AlmaPrep start={first.start} entry="page"
            close={<Link to="/" className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Accueil</Link>} />
        </div>
        <p className="mt-6 text-center"><Link to="/login" className="inline-flex min-h-[44px] items-center text-[16px] font-medium text-foreground underline underline-offset-4">J'ai déjà un compte</Link></p>
      </main>
    </div>
  );
}
