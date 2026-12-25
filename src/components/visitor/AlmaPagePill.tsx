/** Lot ALM12 : la pastille hors de l'accueil (sorties, entraide d'une ville), sur le sujet de la page. */
import { useEffect, useState } from "react";
import AlmaPill from "@/components/visitor/AlmaPill";
import { shownHomeWording, type HomeWording } from "@/lib/homeVariant";
import { homeInvite, sceneStart, type InviteScene } from "@/lib/homeInvite";
import { currentDressing } from "@/lib/seasonDressing";

export default function AlmaPagePill({ scene, city }: { scene: InviteScene; city?: string }) {
  const [wording, setWording] = useState<HomeWording>("image");
  useEffect(() => { setWording(shownHomeWording()); }, []);
  const winter = currentDressing() === "hiver";
  return <AlmaPill label={homeInvite(scene, wording, winter)} start={sceneStart(scene, winter)} city={city} />;
}
