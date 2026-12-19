import { createFileRoute } from "@tanstack/react-router";
import { AdminGuides } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/guides/")({
  component: AdminGuides,
});
