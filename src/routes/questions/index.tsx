import { createFileRoute } from "@tanstack/react-router";
import { PublicShellRoute, QuestionsHub } from "@/app/route-kit";

export const Route = createFileRoute("/questions/")({
  component: () => (
    <PublicShellRoute><QuestionsHub /></PublicShellRoute>
  ),
});
