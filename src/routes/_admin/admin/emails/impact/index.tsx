import { createFileRoute } from "@tanstack/react-router";
import { AdminEmailImpact } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/emails/impact/")({
  component: AdminEmailImpact,
});
