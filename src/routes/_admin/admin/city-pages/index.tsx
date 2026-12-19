import { createFileRoute } from "@tanstack/react-router";
import { AdminCityPages } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/city-pages/")({
  component: AdminCityPages,
});
