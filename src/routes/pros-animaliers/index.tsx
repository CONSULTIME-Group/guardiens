import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/pros-animaliers/")({
  component: () => (
    <Navigate to="/search" replace />
  ),
});
