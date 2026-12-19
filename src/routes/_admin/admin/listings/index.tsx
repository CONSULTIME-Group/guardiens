import { createFileRoute } from "@tanstack/react-router";
import { AdminListings } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/listings/")({
  component: AdminListings,
});
