import { createFileRoute } from "@tanstack/react-router";
import { AdminLegal } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/legal/")({
  component: AdminLegal,
});
