import { createFileRoute } from "@tanstack/react-router";
import { AdminArticles } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/articles/")({
  component: AdminArticles,
});
