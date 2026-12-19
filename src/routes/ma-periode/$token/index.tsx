import { createFileRoute } from "@tanstack/react-router";
import { MaPeriode } from "@/app/route-kit";

export const Route = createFileRoute("/ma-periode/$token/")({
  component: MaPeriode,
});
