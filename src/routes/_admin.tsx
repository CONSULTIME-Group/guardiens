import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/app/route-kit";

// Coquille admin : AdminLayout verifie la session et le role, puis rend la page (Outlet).
export const Route = createFileRoute("/_admin")({
  // Lot SSR-B : espace sous session, rendu dans le navigateur uniquement.
  ssr: false,
  component: () => (
    <AdminLayout />
  ),
});
