import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, Sorties } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/")({
  component: () => (
    <PublicShellRoute><Sorties /></PublicShellRoute>
  ),
});
