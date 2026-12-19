import { createFileRoute } from "@tanstack/react-router";
import { AdminAffinity } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/affinity/")({
  component: AdminAffinity,
});
