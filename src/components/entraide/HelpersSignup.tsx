import { ofCity } from "@/lib/cityWords";
import { Link } from "@/lib/router-compat";

const nf = new Intl.NumberFormat("fr-FR");

/** Lot DATA4 : après les quatre personnes montrées sans compte. Le flou est un dessin, aucune donnée derrière. */
export default function HelpersSignup({ near, total, shownNear, shown, city, back }: {
  near: number; total: number; shownNear: number; shown: number;
  /** « vous » quand le lieu est connu sans nom de ville, null sans lieu. */
  city: string | null;
  back: string;
}) {
  const close = city !== null && near - shownNear > 0;
  const rest = close ? near - shownNear : total - shown;
  if (rest <= 0) return null;
  const people = rest === 1 ? "1 personne prête à aider" : `${nf.format(rest)} personnes prêtes à aider`;
  const where = close ? ` à moins de 30 km ${city === "vous" ? "de chez vous" : ofCity(city)}` : city ? " ailleurs" : "";
  const redirect = encodeURIComponent(back);
  return (
    <div className="relative mt-4 overflow-hidden pb-2" data-testid="helpers-signup">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 grid select-none gap-4 opacity-75 blur-[7px] md:grid-cols-2">
        {["w-24", "w-32"].map((w, i) => (
          <div key={w} className={`flex h-36 gap-3 rounded-lg border border-border bg-card p-5 ${i ? "hidden md:flex" : ""}`}>
            <div className="h-12 w-12 shrink-0 rounded-full bg-foreground/20" />
            <div className="flex-1 space-y-3"><div className={`h-4 rounded-full bg-foreground/50 ${w}`} /><div className="h-3 w-3/4 rounded-full bg-foreground/20" /></div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/90 via-40% to-background to-80%" aria-hidden="true" />
      <div className="relative mx-auto flex max-w-[600px] flex-col items-stretch gap-3 pt-[84px] text-center md:items-center">
        <h3 className="text-balance font-heading text-[26px] font-semibold leading-tight text-foreground md:text-[30px]">Encore {people}{where}</h3>
        <p className="text-balance text-[17px] leading-normal text-foreground">
          {rest === 1 ? "Avec un compte, vous la voyez et vous lui écrivez." : "Avec un compte, vous les voyez toutes et vous leur écrivez."}
        </p>
        <Link to={`/inscription?redirect=${redirect}`} className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-primary px-7 text-[18px] font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          Créer mon compte gratuitement
        </Link>
        <Link to={`/login?redirect=${redirect}`} className="inline-flex min-h-11 items-center justify-center text-[17px] font-semibold text-primary underline underline-offset-4">J'ai déjà un compte</Link>
      </div>
    </div>
  );
}
