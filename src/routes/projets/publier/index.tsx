import { createFileRoute } from "@tanstack/react-router";
import { CreateProjet, ProtectedRoute } from "@/app/route-kit";

export const Route = createFileRoute("/projets/publier/")({
  component: () => (
    <ProtectedRoute><CreateProjet /></ProtectedRoute>
  ),
});
