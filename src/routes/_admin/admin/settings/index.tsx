import { createFileRoute } from "@tanstack/react-router";
import { AdminSettings } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/settings/")({
  component: AdminSettings,
});
