import { createFileRoute } from "@tanstack/react-router";
import { Unsubscribe } from "@/app/route-kit";

export const Route = createFileRoute("/unsubscribe/")({
  component: Unsubscribe,
});
