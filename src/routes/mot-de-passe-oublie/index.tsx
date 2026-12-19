import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/mot-de-passe-oublie/")({
  component: () => (
    <Navigate to="/forgot-password" replace />
  ),
});
