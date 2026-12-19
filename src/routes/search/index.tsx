import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SearchPage } from "@/app/route-kit";

export const Route = createFileRoute("/search/")({
  component: () => (
    <PublicShellRoute><SearchPage /></PublicShellRoute>
  ),
});
