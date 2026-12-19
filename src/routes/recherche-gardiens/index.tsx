import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, SearchOwner } from "@/app/route-kit";

export const Route = createFileRoute("/recherche-gardiens/")({
  component: () => (
    <PublicShellRoute><SearchOwner /></PublicShellRoute>
  ),
});
