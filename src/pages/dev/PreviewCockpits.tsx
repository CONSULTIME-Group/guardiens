/**
 * Page de prévisualisation, réservée à la recette visuelle.
 *
 * Elle rend les deux variantes de la carte d'accueil (gardien et
 * propriétaire) avec plusieurs prénoms, pour permettre au garde fou
 * Playwright de mesurer le nombre de lignes réellement rendues par le
 * titre en 390 px.
 */
import SitterCockpit from "@/components/dashboard/sitter/SitterCockpit";
import OwnerCockpit from "@/components/dashboard/owner/OwnerCockpit";
import { SeasonMemberCard } from "@/components/season/SeasonMemberCard";
import { MemberSidebarSeason, MemberSidebarSnow, MemberTopBarSeason } from "@/components/season/HeroSnow";
import EmptyState from "@/components/shared/EmptyState";

const CASES: { greeting: string; firstName: string }[] = [
  { greeting: "Bonjour", firstName: "Jeremie" },
  { greeting: "Bienvenue", firstName: "Jeremie" },
  { greeting: "Bienvenue", firstName: "Jean-Christophe" },
  { greeting: "Bienvenue", firstName: "J" },
];

const PreviewCockpits = () => (
  <main className="min-w-0 px-4 py-6 space-y-8">
    <h1 className="sr-only">Prévisualisation des cartes d'accueil</h1>
    {/* Lot SAIS2 : cartes de saison, au téléphone (avec gouache) puis à l'ordinateur. Rien hors saison. */}
    {/* Lot SAIS3 : habillage de la barre du téléphone, du pied de la barre latérale et des écrans vides. */}
    <div data-testid="season-topbar-preview" className="relative flex items-center justify-between border-b border-border bg-background px-3 py-2" style={{ height: 61 }}>
      <MemberTopBarSeason />
      <span className="relative font-heading text-lg font-bold"><span className="text-primary">g</span>uardiens</span>
      <span className="relative h-9 w-9 rounded-full bg-primary/15" />
    </div>
    <div data-testid="season-sidebar-preview" className="relative flex h-[320px] w-64 flex-col border border-border bg-card">
      <div className="flex-1 p-4 text-sm text-muted-foreground">Barre latérale (ordinateur)</div>
      <MemberSidebarSeason />
      <MemberSidebarSnow />
      <div className="border-t border-border p-2 text-sm text-foreground/60">Donner mon avis</div>
    </div>
    <div data-testid="season-empty-preview" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {(["sleepingCat", "emptyMailbox", "walkingDog", "emptyCalendar", "heartBookmark", "sitterReady", "quietLeaf"] as const).map((key) => (
        <EmptyState key={key} illustration={key} title="Écran vide" description="Aquarelle de saison." />
      ))}
    </div>
    <div data-testid="season-cards-preview" className="space-y-4">
      <SeasonMemberCard role="sitter" />
      <SeasonMemberCard role="owner" />
      <SeasonMemberCard role="sitter" desktop />
      <SeasonMemberCard role="owner" desktop />
    </div>
    {CASES.map((c, i) => (
      <div key={`sitter-${i}`} data-testid="cockpit-case" data-role="sitter">
        <SitterCockpit
          firstName={c.firstName}
          greeting={c.greeting}
          isAvailable={i % 2 === 0}
        />
      </div>
    ))}
    {CASES.map((c, i) => (
      <div key={`owner-${i}`} data-testid="cockpit-case" data-role="owner">
        <OwnerCockpit
          userId="00000000-0000-0000-0000-000000000000"
          firstName={c.firstName}
          greeting={c.greeting}
          subtitle="Votre maison est prête à accueillir."
        />
      </div>
    ))}
  </main>
);

export default PreviewCockpits;
