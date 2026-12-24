import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

// Lot OUT5 : page retirée, ses anciens liens mènent à la page qui l'a remplacée.
export const Route = createFileRoute("/_admin/admin/hero-weights/")({
  component: () => (
    <Navigate to="/admin/settings" replace />
  ),
});
