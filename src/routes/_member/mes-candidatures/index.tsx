import { createFileRoute } from "@tanstack/react-router";
import { MesCandidatures } from "@/app/route-kit";

export const Route = createFileRoute("/_member/mes-candidatures/")({
  component: MesCandidatures,
});
