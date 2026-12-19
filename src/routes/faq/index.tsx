import { createFileRoute } from "@tanstack/react-router";
import { FAQ } from "@/app/route-kit";

export const Route = createFileRoute("/faq/")({
  component: FAQ,
});
