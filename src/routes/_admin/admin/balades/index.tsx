import { createFileRoute } from "@tanstack/react-router";
import { AdminWalks } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/balades/")({
  component: AdminWalks,
});
