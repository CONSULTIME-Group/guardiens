import { createFileRoute } from "@tanstack/react-router";
import { ApplicationDetail } from "@/app/route-kit";

export const Route = createFileRoute("/_member/candidatures/$id/")({
  component: ApplicationDetail,
});
