import { createFileRoute } from "@tanstack/react-router";
import { RegisterRedirect } from "@/app/route-kit";

export const Route = createFileRoute("/register/")({
  component: RegisterRedirect,
});
