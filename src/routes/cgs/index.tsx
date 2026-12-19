import { createFileRoute } from "@tanstack/react-router";
import { Cgs } from "@/app/route-kit";

export const Route = createFileRoute("/cgs/")({
  component: Cgs,
});
