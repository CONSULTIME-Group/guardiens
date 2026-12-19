import { createFileRoute } from "@tanstack/react-router";
import { Login, PublicOnlyRoute } from "@/app/route-kit";

export const Route = createFileRoute("/login/")({
  component: () => (
    <PublicOnlyRoute><Login /></PublicOnlyRoute>
  ),
});
