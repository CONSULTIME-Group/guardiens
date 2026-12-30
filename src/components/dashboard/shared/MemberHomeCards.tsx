/** Lot RCT1 : les cinq cartes d'information du nouvel accueil, une seule visible. */
import EmailAddressCard from "./EmailAddressCard";
import { HomeCards } from "./HomeCards";
import InstallAppCard from "./InstallAppCard";
import LegalUpdateCard from "./LegalUpdateCard";
import PushResubscribeCard from "./PushResubscribeCard";
import VisibilityNoticeCard from "./VisibilityNoticeCard";

export default function MemberHomeCards({ role }: { role: "owner" | "sitter" }) {
  return (
    <HomeCards>
      <EmailAddressCard />
      <LegalUpdateCard />
      <VisibilityNoticeCard />
      <PushResubscribeCard role={role} />
      <InstallAppCard />
    </HomeCards>
  );
}
