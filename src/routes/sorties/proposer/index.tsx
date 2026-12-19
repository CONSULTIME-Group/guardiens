import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute, SortieCreate } from "@/app/route-kit";

export const Route = createFileRoute("/sorties/proposer/")({
  component: () => (
    <ProtectedRoute><SortieCreate /></ProtectedRoute>
  ),
});
