import { createFileRoute } from "@tanstack/react-router";
import { DashboardRouteShell } from "@/app/route-kit";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardRouteShell,
});
