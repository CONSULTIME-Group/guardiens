import { createFileRoute } from "@tanstack/react-router";
import { ArticleDetail, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/actualites/$slug/")({
  component: () => (
    <PublicShellRoute><ArticleDetail /></PublicShellRoute>
  ),
});
