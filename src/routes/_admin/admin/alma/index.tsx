import { createFileRoute } from "@tanstack/react-router";
import { AdminAlma } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/alma/")({
  component: AdminAlma,
});
