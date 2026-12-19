import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/departements/")({
  component: () => (
    <Navigate to="/departement" replace />
  ),
});
