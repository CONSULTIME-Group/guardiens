import { createFileRoute } from "@tanstack/react-router";
import { AdminReviews } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/reviews/")({
  component: AdminReviews,
});
