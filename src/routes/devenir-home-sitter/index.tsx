import { createFileRoute } from "@tanstack/react-router";
import { RedirectDevenirHomeSitter } from "@/app/route-kit";

export const Route = createFileRoute("/devenir-home-sitter/")({
  component: RedirectDevenirHomeSitter,
});
