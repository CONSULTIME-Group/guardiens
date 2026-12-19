import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, ProtectedRoute } from "@/app/route-kit";

// Espace membre : session exigee, puis coquille AppLayout qui rend la page (Outlet).
export const Route = createFileRoute("/_member")({
  component: () => (
    <ProtectedRoute><AppLayout /></ProtectedRoute>
  ),
});
