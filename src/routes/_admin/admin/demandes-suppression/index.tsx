import { createFileRoute } from "@tanstack/react-router";
import { AdminDeletionRequests } from "@/app/route-kit";

export const Route = createFileRoute("/_admin/admin/demandes-suppression/")({
  component: AdminDeletionRequests,
});
