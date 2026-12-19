import { createFileRoute } from "@tanstack/react-router";
import { ArticleEditor } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/articles/$id/")({
  component: ArticleEditor,
});
