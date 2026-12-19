import { createFileRoute } from "@tanstack/react-router";
import { AdminEmailHealth } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/emails/")({
  component: AdminEmailHealth,
});
