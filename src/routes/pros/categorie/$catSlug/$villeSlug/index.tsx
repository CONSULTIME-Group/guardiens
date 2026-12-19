import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/pros/categorie/$catSlug/$villeSlug/")({
  component: () => (
    <Navigate to="/search" replace />
  ),
});
