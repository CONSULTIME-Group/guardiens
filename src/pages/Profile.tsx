import { useAuth } from "@/contexts/AuthContext";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { asksForSitterSpace } from "@/lib/profileSpace";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import Head from "@/components/seo/Head";
import { useMaPageFlag } from "@/hooks/useMaPageFlag";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";

const SitterProfilePage = lazy(() => import("./SitterProfile"), "SitterProfile");
const OwnerProfilePage = lazy(() => import("./OwnerProfile"), "OwnerProfile");

const MaPage = lazy(() => import("./MaPage"), "MaPage");

const Profile = () => {
  const { user, activeRole, switchRole } = useAuth();
  const [params] = useSearchParams();
  // Lot PRF1 : un double rôle qui suit un lien du gardien passe dans cet espace.
  // Une seule fois par adresse : s'il revient ensuite côté propriétaire, on le laisse.
  const address = params.toString();
  // Lot PRF2 : la page du membre, éteinte par défaut. Un lien vers une rubrique ouvre toujours son formulaire.
  const maPage = useMaPageFlag(params);
  const wantsForm = params.has("section") || params.has("focus");
  const [seen, setSeen] = useState<string | null>(null);
  const toSitter = seen !== address && activeRole === "owner" && user?.role === "both" && asksForSitterSpace(params);
  useEffect(() => {
    if (!user || seen === address) return;
    if (toSitter) switchRole("sitter", "lien");
    setSeen(address);
  }, [user, seen, address, toSitter, switchRole]);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <Suspense fallback={<ProfileSkeleton />}>
        {!wantsForm && maPage.loading ? <ProfileSkeleton /> : !wantsForm && maPage.on ? <MaPage preview={maPage.preview} /> : activeRole === "owner" && !toSitter ? <OwnerProfilePage /> : <SitterProfilePage />}
      </Suspense>
    </>
  );
};

export default Profile;
