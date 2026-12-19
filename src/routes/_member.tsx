import { createFileRoute } from "@tanstack/react-router";
import { AppLayout, ProtectedRoute } from "@/app/route-kit";

// Espace membre : session exigee, puis coquille AppLayout qui rend la page (Outlet).
export const Route = createFileRoute("/_member")({
  // Lot SSR-B : espace sous session, rendu dans le navigateur uniquement.
  ssr: false,
  component: () => (
    <ProtectedRoute><AppLayout /></ProtectedRoute>
  ),
});
