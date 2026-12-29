import { createFileRoute } from "@tanstack/react-router";
import { AdminEnvies } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/envies/")({
  component: AdminEnvies,
});
