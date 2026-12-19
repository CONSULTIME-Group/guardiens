import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/app/route-kit";

export const Route = createFileRoute("/contact/")({
  component: Contact,
});
