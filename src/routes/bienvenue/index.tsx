import { createFileRoute } from "@tanstack/react-router";
import { ArrivalRoutes, ProtectedRoute } from "@/app/route-kit";

export const Route = createFileRoute("/bienvenue/")({
  component: () => (
    <ArrivalRoutes g={ProtectedRoute} />
  ),
});
