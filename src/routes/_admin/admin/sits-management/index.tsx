import { createFileRoute } from "@tanstack/react-router";
import { AdminSitsManagement } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/sits-management/")({
  component: AdminSitsManagement,
});
