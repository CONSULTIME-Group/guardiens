import { createFileRoute } from "@tanstack/react-router";
import { MonSecteur } from "@/app/route-kit";

export const Route = createFileRoute("/_member/mon-secteur/")({
  component: MonSecteur,
});
