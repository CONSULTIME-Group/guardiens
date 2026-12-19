import { createFileRoute } from "@tanstack/react-router";
import { EmergencySitter } from "@/app/route-kit";

export const Route = createFileRoute("/gardien-urgence/")({
  component: EmergencySitter,
});
