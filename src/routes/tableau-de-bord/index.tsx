import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/tableau-de-bord/")({
  component: () => (
    <Navigate to="/dashboard" replace />
  ),
});
