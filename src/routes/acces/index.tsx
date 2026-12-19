import { createFileRoute } from "@tanstack/react-router";
import { EmailDeepLink } from "@/app/route-kit";

export const Route = createFileRoute("/acces/")({
  component: EmailDeepLink,
});
