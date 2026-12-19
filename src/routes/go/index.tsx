import { createFileRoute } from "@tanstack/react-router";
import { EmailClickRedirect } from "@/app/route-kit";

export const Route = createFileRoute("/go/")({
  component: EmailClickRedirect,
});
