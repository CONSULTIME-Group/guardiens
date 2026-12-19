import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/profil/")({
  component: () => (
    <Navigate to="/profile" replace />
  ),
});
