import { createFileRoute } from "@tanstack/react-router";
import { GradesGuardiens, PublicShellRoute } from "@/app/route-kit";

export const Route = createFileRoute("/grades/")({
  component: () => (
    <PublicShellRoute><GradesGuardiens /></PublicShellRoute>
  ),
});
