import { createFileRoute } from "@tanstack/react-router";
import { LeaveReview } from "@/app/route-kit";

export const Route = createFileRoute("/_member/review/$sitId/")({
  component: LeaveReview,
});
