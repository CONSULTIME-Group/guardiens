import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SortiesAiguillage } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/")({
  component: () => (
    <PublicShellRoute><SortiesAiguillage page="accueil" /></PublicShellRoute>
  ),
});
