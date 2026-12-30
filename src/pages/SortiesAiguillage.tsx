/**
 * Lot PER2 : aiguillage de /sorties, /sorties/{sortie ou ville} et /sorties/{ville}/{activité}.
 * Drapeau « perrons » éteint : la rubrique et les fiches restent celles d'aujourd'hui, l'équipe voit l'aperçu.
 */
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Navigate, useParams } from "@/lib/router-compat";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { usePerronsEnabled } from "@/hooks/usePerronsEnabled";
import { activityFromSlug, isOutingSlug } from "@/lib/perrons";

const Rubrique = lazyWithRetry(() => import("@/pages/SortiesRubrique"), "SortiesRubrique");
const Sorties = lazyWithRetry(() => import("@/pages/Sorties"), "Sorties");
const SortieDetail = lazyWithRetry(() => import("@/pages/SortieDetail"), "SortieDetail");
const NotFound = lazyWithRetry(() => import("@/pages/NotFound"), "NotFound");

const Wait = () => <div className="mx-auto max-w-5xl space-y-4 px-5 py-6"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-28 w-full" /></div>;

const Accueil = () => {
  const { enabled, preview } = usePerronsEnabled();
  return enabled ? <Rubrique preview={preview} /> : <Sorties />;
};

const FicheOuVille = () => {
  const { slug = "" } = useParams();
  const { enabled, loading, preview } = usePerronsEnabled();
  if (isOutingSlug(slug)) return <SortieDetail />;
  if (enabled) return <Rubrique town={slug} preview={preview} />;
  return loading ? <Wait /> : <SortieDetail />;
};

const Activite = () => {
  const { slug = "", activity: raw } = useParams();
  const { enabled, loading, preview } = usePerronsEnabled();
  const activity = activityFromSlug(raw);
  if (enabled) return activity ? <Rubrique town={slug} activity={activity} preview={preview} /> : <NotFound />;
  return loading ? <Wait /> : <Navigate to="/sorties" replace />;
};

const SortiesAiguillage = ({ page }: { page: "accueil" | "fiche" | "activite" }) => (
  <Suspense fallback={<Wait />}>
    {page === "accueil" ? <Accueil /> : page === "fiche" ? <FicheOuVille /> : <Activite />}
  </Suspense>
);

export default SortiesAiguillage;
