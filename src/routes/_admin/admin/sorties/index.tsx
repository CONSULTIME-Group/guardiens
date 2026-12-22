import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot SORT15 : les sorties sont un onglet de la page Entraide & sorties.
export const Route = createFileRoute("/_admin/admin/sorties/")({
  component: () => (
    <Navigate to="/admin/small-missions?tab=sorties" replace />
  ),
});
