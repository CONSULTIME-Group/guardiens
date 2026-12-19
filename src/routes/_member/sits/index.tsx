import { createFileRoute } from "@tanstack/react-router";
import { Sits } from "@/app/route-kit";

export const Route = createFileRoute("/_member/sits/")({
  component: Sits,
});
