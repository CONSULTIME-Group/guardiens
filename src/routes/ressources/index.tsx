import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, Ressources } from "@/app/route-kit";

export const Route = createFileRoute("/ressources/")({
  component: () => (
    <PublicShellRoute><Ressources /></PublicShellRoute>
  ),
});
