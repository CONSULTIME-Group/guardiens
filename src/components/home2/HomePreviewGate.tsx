/** Lot TDB2e : sélecteur d'aperçu du nouvel accueil. Comptes admin, et seulement quand ?accueil=2 est posé dans l'onglet. */
import { lazy, Suspense, type ReactNode } from "react";
import { useAdmin } from "@/hooks/useAdmin";
import { homePreviewAsked } from "@/lib/homeV2Switch";

const HomePreview = lazy(() => import("./HomePreview"));

function AdminGate({ desktop, today, children }: { desktop: boolean; today: string; children: ReactNode }) {
  const { isAdmin } = useAdmin();
  if (!isAdmin) return <>{children}</>;
  return <Suspense fallback={children}><HomePreview desktop={desktop} today={today}>{children}</HomePreview></Suspense>;
}

export default function HomePreviewGate(props: { desktop: boolean; today: string; children: ReactNode }) {
  return homePreviewAsked() ? <AdminGate {...props} /> : <>{props.children}</>;
}
