import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import AffinityPilotCard from "./_components/dashboard/AffinityPilotCard";

/**
 * Page dédiée au pilotage du score d'affinité. Accueille la carte déplacée
 * depuis la vue d'ensemble (distribution, visibilité, surfaces, 30 jours).
 * Le titre d'onglet est posé par AdminLayout ("Score d'affinité | Admin Guardiens").
 */
const AdminAffinity = () => (
  <div className="space-y-6">
    <AdminPageHeader
      title="Score d'affinité"
      description="Distribution, visibilité et surfaces du score d'affinité sur 30 jours."
    />
    <AffinityPilotCard />
  </div>
);

export default AdminAffinity;
