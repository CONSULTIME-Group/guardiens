import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SortiesAiguillage } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/$slug/")({
  component: () => (
    <PublicShellRoute><SortiesAiguillage page="fiche" /></PublicShellRoute>
  ),
});
