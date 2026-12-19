import { createFileRoute } from "@tanstack/react-router";
import { AdminPrerender } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/prerender/")({
  component: AdminPrerender,
});
