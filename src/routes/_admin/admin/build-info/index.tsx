import { createFileRoute } from "@tanstack/react-router";
import { BuildInfo } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/build-info/")({
  component: BuildInfo,
});
