import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SearchPage } from "@/app/route-kit";

export const Route = createFileRoute("/recherche/")({
  component: () => (
    <PublicShellRoute><SearchPage /></PublicShellRoute>
  ),
});
