import { createFileRoute } from "@tanstack/react-router";
import { MesEnvies } from "@/app/route-kit";

export const Route = createFileRoute("/envies/")({
  component: MesEnvies,
});
