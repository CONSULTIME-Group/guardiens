import { createFileRoute } from "@tanstack/react-router";
import { AdminAudit } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/audit/")({
  component: AdminAudit,
});
