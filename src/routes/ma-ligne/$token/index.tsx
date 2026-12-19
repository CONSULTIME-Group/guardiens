import { createFileRoute } from "@tanstack/react-router";
import { MaLigne } from "@/app/route-kit";

export const Route = createFileRoute("/ma-ligne/$token/")({
  component: MaLigne,
});
