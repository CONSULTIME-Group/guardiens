import { createFileRoute } from "@tanstack/react-router";
import { CreateSmallMission, ProtectedRoute } from "@/app/route-kit";

export const Route = createFileRoute("/petites-missions/creer/")({
  component: () => (
    <ProtectedRoute><CreateSmallMission /></ProtectedRoute>
  ),
});
