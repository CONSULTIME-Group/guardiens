import { createFileRoute } from "@tanstack/react-router";
import { DepartmentPage, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/departement/$slug/")({
  component: () => (
    <PublicShellRoute><DepartmentPage /></PublicShellRoute>
  ),
});
