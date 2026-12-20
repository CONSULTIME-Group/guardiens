import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot SLUG1 (20/12/2026) : /balades n'a pas de page ; les balades vivent dans les guides
// (/guides/:ville/balades/:balade). Googlebot demandait /balades (404).
export const Route = createFileRoute("/balades/")({
  component: () => (
    <Navigate to="/guides" replace />
  ),
});
