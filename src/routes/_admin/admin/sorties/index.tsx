import { createFileRoute } from "@tanstack/react-router";
import { AdminOutings } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/sorties/")({
  component: AdminOutings,
});
