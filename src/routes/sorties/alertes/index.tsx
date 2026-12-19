import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SortiesAlertes } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/alertes/")({
  component: () => (
    <PublicShellRoute><SortiesAlertes /></PublicShellRoute>
  ),
});
