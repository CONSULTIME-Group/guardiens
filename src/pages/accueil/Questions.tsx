/** Lot ACC1 : les questions que tout le monde se pose, d'un côté ou de l'autre de la porte. */
import { useNavigate } from "@/lib/router-compat";
import { AccueilShell, Founders, MainButton, useAccueilViewed } from "@/components/accueil/AccueilUI";

const QUESTIONS = {
  gardien: [
    { q: "Je n'ai jamais gardé, c'est grave ?", a: "Tout le monde commence un jour. Un mot sincère compte davantage qu'une longue liste." },
    { q: "Est-ce que je suis payé ?", a: "Vous séjournez dans la maison, et la garde se fait sans argent entre vous." },
    { q: "Et si la maison ne me convient pas ?", a: "Vous posez toutes vos questions par message ou en visio avant de dire oui. Vous acceptez quand vous le sentez." },
    { q: "Qui prévenir en cas de souci ?", a: "Le guide de la maison réunit les contacts utiles et le vétérinaire. Vous le recevez une fois la garde confirmée. Et nous lisons vos messages." },
  ],
  proprietaire: [
    { q: "Je confie ma maison à qui ?", a: "À une personne que vous avez choisie. Vous lisez son profil et ses avis, vous vous écrivez, vous vous appelez en visio. Vous dites oui quand vous le sentez." },
    { q: "Et si elle annule avant de venir ?", a: "Écrivez-nous : nous regardons la situation avec vous, et votre annonce peut accueillir d'autres candidatures." },
    { q: "Et si mon animal tombe malade ?", a: "Vous notez votre vétérinaire et vos consignes dans le guide de la maison. Votre gardien les a sous la main, et vous appelle." },
    { q: "Combien ça coûte ?", a: "Guardiens est gratuit, et la garde se fait sans argent entre vous." },
  ],
} as const;

export function Questions({ kind, onBack }: { kind: keyof typeof QUESTIONS; onBack: () => void }) {
  const navigate = useNavigate();
  useAccueilViewed(`questions-${kind}`);
  return (
    <AccueilShell step={`questions-${kind}`} title="Vos questions" onBack={onBack} foot={<MainButton onClick={onBack}>J'y vois plus clair</MainButton>}>
      <div className="acc-two !items-start">
        <div><Founders size={72} /><h1 className="mt-4">Ce que tout le monde se demande</h1>
          <p className="acc-lead mt-3">Une autre question ? <button type="button" className="underline underline-offset-4" onClick={() => navigate("/contact")}>Écrivez-nous</button>, ou demandez à Alma.</p></div>
        <div className="mt-5 lg:mt-0">
          {QUESTIONS[kind].map((x, i) => (
            <details key={x.q} className="acc-rule group py-1" open={i === 0}>
              <summary className="acc-serif flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-semibold leading-snug lg:text-xl">{x.q}<span aria-hidden="true" className="text-2xl font-normal group-open:rotate-45" style={{ color: "var(--acc-green)" }}>+</span></summary>
              <p className="pb-4 text-[17px]" style={{ color: "var(--acc-mut)" }}>{x.a}</p>
            </details>))}
          <div className="acc-rule" />
        </div>
      </div>
    </AccueilShell>
  );
}
