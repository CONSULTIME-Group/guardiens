import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute, ShareWalk } from "@/app/route-kit";

export const Route = createFileRoute("/balades/partager/")({
  component: () => (
    <ProtectedRoute><ShareWalk /></ProtectedRoute>
  ),
});
