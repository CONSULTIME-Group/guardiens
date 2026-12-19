import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, QuestionDetail } from "@/app/route-kit";

export const Route = createFileRoute("/questions/$id/")({
  component: () => (
    <PublicShellRoute><QuestionDetail /></PublicShellRoute>
  ),
});
