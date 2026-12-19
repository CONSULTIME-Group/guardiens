import { createFileRoute } from "@tanstack/react-router";
import { DepartmentsIndex, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/departement/")({
  component: () => (
    <PublicShellRoute><DepartmentsIndex /></PublicShellRoute>
  ),
});
