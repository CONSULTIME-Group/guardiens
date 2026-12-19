import { createFileRoute } from "@tanstack/react-router";
import { AdminBreeds } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/breeds/")({
  component: AdminBreeds,
});
