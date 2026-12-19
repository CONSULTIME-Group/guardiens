import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, ProtectedRoute, Publier } from "@/app/route-kit";

export const Route = createFileRoute("/publier/")({
  component: () => (
    <ProtectedRoute><AppLayout><Publier /></AppLayout></ProtectedRoute>
  ),
});
