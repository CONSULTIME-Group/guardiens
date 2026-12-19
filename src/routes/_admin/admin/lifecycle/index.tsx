import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/lifecycle/")({
  component: () => (
    <Navigate to="/admin/nurturing" replace />
  ),
});
