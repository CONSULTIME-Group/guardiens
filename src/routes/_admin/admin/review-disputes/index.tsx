import { createFileRoute } from "@tanstack/react-router";
import { AdminReviewDisputes } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/review-disputes/")({
  component: AdminReviewDisputes,
});
