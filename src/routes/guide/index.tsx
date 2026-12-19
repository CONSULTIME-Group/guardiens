import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/guide/")({
  component: () => (
    <Navigate to="/guides" replace />
  ),
});
