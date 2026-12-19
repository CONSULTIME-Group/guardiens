import { createFileRoute } from "@tanstack/react-router";
import { AdminDepartments } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/departments/")({
  component: AdminDepartments,
});
