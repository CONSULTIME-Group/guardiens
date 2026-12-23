import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot PIL1 : les chiffres de l'entraide sont un onglet de la page Entraide & sorties.
export const Route = createFileRoute("/_admin/admin/pilotage-entraide/")({
  component: () => (
    <Navigate to="/admin/small-missions?tab=chiffres" replace />
  ),
});
