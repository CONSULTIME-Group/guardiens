import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SortiesAiguillage } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/$slug/$activity/")({
  component: () => (
    <PublicShellRoute><SortiesAiguillage page="activite" /></PublicShellRoute>
  ),
});
