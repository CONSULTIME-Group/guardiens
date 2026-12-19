import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/app/route-kit";

export const Route = createFileRoute("/")({
  component: Landing,
});
