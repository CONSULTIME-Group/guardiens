/** Lot PRF5 : le logement, dit en phrases. */
import { Link } from "@/lib/router-compat";
import type { useMaPage } from "@/hooks/useMaPage";
import Phrase, { LINK, type PhraseControl } from "./Phrase";
import PhotosMaison, { SHOWN_PHOTOS } from "./PhotosMaison";
import FreeText, { Note, Part } from "./TexteLibre";
import { Strip } from "./Tirage";

export default function Maison({ p, c }: { p: ReturnType<typeof useMaPage>; c: PhraseControl }) {
  const home = p.answers.owner;
  const photos = p.extras?.housePhotos ?? [];
  const it = ["apartment", "chalet", "other"].includes(home.property_type) ? "Il" : "Elle";
  return (
    <>
      <Phrase c={c} parts={[
        "C'est ", { word: "logement" }, home.environments.length ? ", " : `. ${it} se trouve `, { word: "cadre" }, ".",
        ...(home.rooms_count || home.bedrooms_count ? [` ${it} a `, { word: "pieces" } as const, ", dont ", { word: "chambres" } as const, "."] : [" Le nombre de pièces : ", { word: "pieces" } as const, "."]),
      ]} />
      <Phrase className="mt-4" c={c} parts={["Sur place, il y a ", { word: "equipements" }, "."]} />
      <Part title="Venir chez moi"><Phrase c={c} parts={["Pour la garde, une voiture est ", { word: "voiture" }, ". En fauteuil roulant, on y circule ", { word: "fauteuil" }, "."]} /></Part>
      <Part title="Ce qui fait son charme">
        <FreeText bare label="Ce qui fait son charme" value={home.description} max={3000} rows={6} empty="Raconter la maison en quelques phrases" placeholder="Une maison claire, avec un vieux tilleul devant la cuisine." ai="description"
          aiContext={{ property_type: home.property_type, environment: home.environments.join(", "), city: home.city }} saving={p.saving} onSave={(description) => p.saveText({ side: "owner", patch: { description } })} />
        <Note>Repris dans vos annonces.</Note>
      </Part>
      <Part title="Ses photos">
        <Strip label="Les photos de votre maison"><PhotosMaison photos={photos} /></Strip>
        <Link to="/owner-profile?section=gallery" className={LINK}>{photos.length > SHOWN_PHOTOS ? `Voir mes ${photos.length} photos` : "Ajouter ou ranger mes photos"}</Link>
      </Part>
    </>
  );
}
