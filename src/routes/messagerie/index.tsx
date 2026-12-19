import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/app/route-kit";

export const Route = createFileRoute("/messagerie/")({
  component: () => (
    <Navigate to="/messages" replace />
  ),
});
