import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot BAL2 : les balades sont un onglet de la page Entraide & sorties.
export const Route = createFileRoute("/_admin/admin/balades/")({
  component: () => (
    <Navigate to="/admin/small-missions?tab=balades" replace />
  ),
});
