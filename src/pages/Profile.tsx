import { useAuth } from "@/contexts/AuthContext";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { asksForSitterSpace } from "@/lib/profileSpace";
import { lazyWithRetry as lazy } from "@/lib/lazyWithRetry";
import Head from "@/components/seo/Head";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";

const SitterProfilePage = lazy(() => import("./SitterProfile"), "SitterProfile");
const OwnerProfilePage = lazy(() => import("./OwnerProfile"), "OwnerProfile");

const Profile = () => {
  const { user, activeRole, switchRole } = useAuth();
  const [params] = useSearchParams();
  // Lot PRF1 : un double rôle qui suit un lien du gardien passe dans cet espace.
  // Une seule fois par adresse : s'il revient ensuite côté propriétaire, on le laisse.
  const address = params.toString();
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
        {activeRole === "owner" && !toSitter ? <OwnerProfilePage /> : <SitterProfilePage />}
      </Suspense>
    </>
  );
};

export default Profile;
