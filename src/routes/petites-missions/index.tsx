import { createFileRoute } from "@tanstack/react-router";
import { EntraideHub, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/")({
  component: () => (
    <PublicShellRoute><EntraideHub /></PublicShellRoute>
  ),
});
