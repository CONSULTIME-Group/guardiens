import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/parametres/")({
  component: () => (
    <Navigate to="/settings" replace />
  ),
});
