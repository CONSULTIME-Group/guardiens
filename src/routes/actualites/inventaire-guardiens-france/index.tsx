import { createFileRoute } from "@tanstack/react-router";
import { ArticleInventaire, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/actualites/inventaire-guardiens-france/")({
  component: () => (
    <PublicShellRoute><ArticleInventaire /></PublicShellRoute>
  ),
});
