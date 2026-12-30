/**
 * Invitation à se déclarer disponible pour une association.
 *
 * Le formulaire vit dans la section compétences du profil. Le texte dit la même chose que la case
 * qu'on y coche, et l'usage qui en est fait. La destination suit l'état de la
 * personne : gardien, propriétaire, ou visiteur qui doit d'abord créer son compte.
 */
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { volunteerNotifyOpen } from "@/lib/volunteerAvailability";
import VolunteerCountByDepartment from "@/components/associations/VolunteerCountByDepartment";

export const VolunteerInviteBlock = ({ departementCode }: { departementCode?: string | null }) => {
  const { isAuthenticated, activeRole } = useAuth();

  const notifyOpen = volunteerNotifyOpen();

  const target = !isAuthenticated
    ? "/inscription"
    : activeRole === "owner"
      ? "/owner-profile?section=skills"
      : "/profile?section=competences";

  return (
    <section className="mt-12 flex flex-wrap items-center justify-between gap-x-12 gap-y-5 rounded-3xl bg-pastel-sage p-6 md:p-9">
      <div className="min-w-0 flex-[1_1_280px]">
        <h2 className="font-heading text-2xl font-semibold leading-tight text-pastel-sage-ink md:text-[28px]">
          Envie d'aider près de chez vous&nbsp;?
        </h2>
        <p className="mt-2 max-w-[56ch] text-[17px] text-pastel-sage-ink">
          Dites-le dans votre profil : qui vous aimeriez aider, où, et à quel rythme.
          {notifyOpen
            ? " Vous pouvez aussi demander à être prévenu par email quand une association cherche de l'aide."
            : " Nous savons ainsi où se trouvent les personnes prêtes à donner un coup de main."}
        </p>
        <VolunteerCountByDepartment departementCode={departementCode} className="mt-2 text-pastel-sage-ink" />
      </div>
      <Button asChild className="min-h-[50px] rounded-full px-7 text-[17px]">
        <Link to={target}>{isAuthenticated ? "Me déclarer disponible" : "Créer mon compte"}</Link>
      </Button>
    </section>
  );
};

export default VolunteerInviteBlock;
