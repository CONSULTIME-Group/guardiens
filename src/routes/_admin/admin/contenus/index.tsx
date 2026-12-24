import { createFileRoute } from "@tanstack/react-router";
import { AdminContents } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/contenus/")({
  component: AdminContents,
});
