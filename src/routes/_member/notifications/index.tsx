import { createFileRoute } from "@tanstack/react-router";
import { Notifications } from "@/app/route-kit";

export const Route = createFileRoute("/_member/notifications/")({
  component: Notifications,
});
