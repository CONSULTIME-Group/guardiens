/** Lot PRF2 : page du membre allumée, l'ancien sommaire du propriétaire y mène ; ses rubriques gardent leurs adresses. */
import { Suspense } from "react";
import { Navigate, useSearchParams } from "@/lib/router-compat";
import { answersTarget } from "@/lib/reponses";
import { useMaPageFlag } from "@/hooks/useMaPageFlag";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";

const Reponses = lazy(() => import("./Reponses"), "Reponses");
const OwnerProfile = lazy(() => import("./OwnerProfile"), "OwnerProfile");

export default function OwnerProfileEntry() {
  const [params] = useSearchParams();
  const page = useMaPageFlag(params);
  const wantsForm = ["section", "focus", "from"].some((k) => params.has(k));
  // Lot PRF4 : « Attentes » est devenue une page de phrases, à la même adresse.
  const answers = params.get("section") === "rules" ? answersTarget(params, false) : null;
  if (answers) return <Suspense fallback={<ProfileSkeleton />}><Reponses target={answers} /></Suspense>;
  if (!wantsForm && page.loading) return <ProfileSkeleton />;
  if (!wantsForm && page.on) return <Navigate to={page.preview ? "/profile?apercu=page" : "/profile"} replace />;
  return <Suspense fallback={<ProfileSkeleton />}><OwnerProfile /></Suspense>;
}
