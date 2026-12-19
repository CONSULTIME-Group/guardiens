import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/mon-profil/")({
  component: () => (
    <Navigate to="/profile" replace />
  ),
});
