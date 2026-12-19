import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/se-connecter/")({
  component: () => (
    <Navigate to="/login" replace />
  ),
});
