/** Lot ALM16 : /alma. Un membre y trouve la conversation (`AlmaMemberPage`, chargée pour lui seul), un visiteur ce qu'elle sait faire. */
import { Suspense } from "react";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import Head from "@/components/seo/Head";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import face from "@/assets/aquarelles/alma-tete-156.webp";

const AlmaMemberPage = lazy(() => import("@/components/ai/alma/AlmaMemberPage"), "AlmaMemberPage");

export default function AlmaPage() {
  const { user, activeRole } = useAuth();
  return (
    <>
      <Head>
        <title>Alma · Guardiens</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      {user?.id ? (
        <Suspense fallback={<div className="alma-page min-h-[60vh]" aria-hidden="true" />}><AlmaMemberPage key={user.id} userId={user.id} firstName={user.firstName} role={activeRole === "owner" ? "owner" : "sitter"} /></Suspense>
      ) : (
        <div className="mx-auto max-w-xl px-5 py-14 text-center">
          <img src={face} alt="" width={120} height={120} className="mx-auto h-[120px] w-[120px] rounded-full" />
          <h1 className="mt-5 font-heading text-[28px] font-semibold leading-tight text-foreground">Alma, compagne IA de Guardiens</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-foreground/80">Elle cherche une garde avec vous, prépare votre annonce, demande un coup de main ou imagine une sortie près de chez vous. Vous relisez, vous décidez.</p>
          <Button asChild size="lg" className="mt-7"><Link to="/inscription">Créer mon compte</Link></Button>
        </div>
      )}
    </>
  );
}
