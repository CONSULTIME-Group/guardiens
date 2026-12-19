import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "@/app/route-kit";

export const Route = createFileRoute("/_member/settings/")({
  component: Settings,
});
