import { createFileRoute } from "@tanstack/react-router";
import { Recompenses } from "@/app/route-kit";

export const Route = createFileRoute("/_member/recompenses/")({
  component: Recompenses,
});
