import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SitterSearch } from "@/app/route-kit";

export const Route = createFileRoute("/recherche-gardiens/")({
  component: () => (
    <PublicShellRoute><SitterSearch /></PublicShellRoute>
  ),
});
