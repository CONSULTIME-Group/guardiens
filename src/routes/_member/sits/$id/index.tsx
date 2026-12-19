import { createFileRoute } from "@tanstack/react-router";
import { SitDetail } from "@/app/route-kit";

export const Route = createFileRoute("/_member/sits/$id/")({
  component: SitDetail,
});
