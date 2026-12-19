import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalysisRequests } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/analysis-requests/")({
  component: AdminAnalysisRequests,
});
