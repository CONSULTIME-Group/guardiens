import { createFileRoute } from "@tanstack/react-router";
import { AdminUsers } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/users/")({
  component: AdminUsers,
});
