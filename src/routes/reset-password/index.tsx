import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/app/route-kit";

export const Route = createFileRoute("/reset-password/")({
  component: ResetPassword,
});
