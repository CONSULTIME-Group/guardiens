import { createFileRoute } from "@tanstack/react-router";
import { ForgotPassword, PublicOnlyRoute } from "@/app/route-kit";

export const Route = createFileRoute("/forgot-password/")({
  component: () => (
    <PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>
  ),
});
