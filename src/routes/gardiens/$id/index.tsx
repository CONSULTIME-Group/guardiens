import { createFileRoute } from "@tanstack/react-router";
import { PublicSitterProfile } from "@/app/route-kit";

export const Route = createFileRoute("/gardiens/$id/")({
  component: PublicSitterProfile,
});
