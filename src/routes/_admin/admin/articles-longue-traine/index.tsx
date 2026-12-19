import { createFileRoute } from "@tanstack/react-router";
import { AdminLongTailArticles } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/articles-longue-traine/")({
  component: AdminLongTailArticles,
});
