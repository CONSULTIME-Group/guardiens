import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot OUT5 : page retirée, ses anciens liens mènent à la page qui l'a remplacée.
export const Route = createFileRoute("/_admin/admin/build-info/")({
  component: () => (
    <Navigate to="/admin/diagnostics" replace />
  ),
});
