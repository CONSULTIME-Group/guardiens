import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/nouveau/")({
  component: () => (
    <Navigate to="/petites-missions/creer" replace />
  ),
});
