import { createFileRoute } from "@tanstack/react-router";
import { CreateSit } from "@/app/route-kit";

export const Route = createFileRoute("/_member/sits/create/")({
  component: CreateSit,
});
