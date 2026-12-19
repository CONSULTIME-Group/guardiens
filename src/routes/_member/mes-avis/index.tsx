import { createFileRoute } from "@tanstack/react-router";
import { MesAvis } from "@/app/route-kit";

export const Route = createFileRoute("/_member/mes-avis/")({
  component: MesAvis,
});
