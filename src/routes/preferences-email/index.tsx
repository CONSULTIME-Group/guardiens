import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/preferences-email/")({
  component: () => (
    <Navigate to="/email-preferences" replace />
  ),
});
