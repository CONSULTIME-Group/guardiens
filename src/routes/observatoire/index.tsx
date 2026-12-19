import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/observatoire/")({
  component: () => (
    <Navigate to="/observatoire-garde-animaux" replace />
  ),
});
