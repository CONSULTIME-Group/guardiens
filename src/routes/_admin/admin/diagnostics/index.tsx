import { createFileRoute } from "@tanstack/react-router";
import { AdminDiagnostics } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/diagnostics/")({
  component: AdminDiagnostics,
});
