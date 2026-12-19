import { createFileRoute } from "@tanstack/react-router";
import { CookiesPage } from "@/app/route-kit";

export const Route = createFileRoute("/cookies/")({
  component: CookiesPage,
});
