import { createFileRoute } from "@tanstack/react-router";
import { AdminReports } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/reports/")({
  component: AdminReports,
});
