/**
 * Lot CLE7 : grade de départ sur la page Récompenses, 7 jours après
 * l'accueil. « Vous commencez Visage connu. Grâce à vos 2 gardes et votre
 * profil complet. » Sans historique : le grade seul.
 */
import { useKeysWelcome } from "@/hooks/useKeysWelcome";
import { emblemAlt, emblemSrc } from "@/lib/keysGrades";
import { startBecause, startCardVisible, startGradeName } from "@/lib/keysLaunch";
import { CarnetPage } from "./CoinCarnet";

export default function KeysStartCard() {
  const { data } = useKeysWelcome();
  if (!data || !startCardVisible(data)) return null;
  const level = Math.max(1, Math.min(6, data.level || 1));
  const because = startBecause(data);
  return (
    <CarnetPage labelledBy="grade-depart" testId="keys-start-card" className="flex flex-col items-start gap-3 py-6 pl-[22px] pr-10">
      <img src={emblemSrc(level, 320)} alt={emblemAlt(level)} width={150} height={150} className="h-[150px] w-[150px] object-contain" style={{ transform: "rotate(-5deg)" }} />
      <p className="m-0 text-sm text-muted-foreground">Vous commencez</p>
      <h2 id="grade-depart" className="-mt-2 font-heading text-[32px] font-semibold leading-tight text-foreground">{startGradeName(data)}</h2>
      {because && <p className="m-0 text-base leading-relaxed text-foreground">{because}</p>}
    </CarnetPage>
  );
}
