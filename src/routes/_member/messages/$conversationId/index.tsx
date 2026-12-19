import { createFileRoute } from "@tanstack/react-router";
import { Messages } from "@/app/route-kit";

export const Route = createFileRoute("/_member/messages/$conversationId/")({
  component: Messages,
});
