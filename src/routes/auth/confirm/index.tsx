import { createFileRoute } from "@tanstack/react-router";
import { AuthConfirm } from "@/app/route-kit";

export const Route = createFileRoute("/auth/confirm/")({
  component: AuthConfirm,
});
