import type { PagePhoto } from "@/hooks/useMaPage";
import gardes from "@/assets/aquarelles/univers-gardes-320.webp";
import { photoName, showsBedroom } from "@/lib/homePhotoNames";
import Tirage from "./Tirage";

/** Au-delà, un lien : certains foyers ont trente photos. */
export const SHOWN_PHOTOS = 8;
const GALLERY = "/owner-profile?section=gallery";

/** Les tirages de la maison, et la place vide qui dit laquelle manque : sur la page du membre et dans « Ma maison ». */
export default function PhotosMaison({ photos, start = 0 }: { photos: PagePhoto[]; start?: number }) {
  return (
    <>
      {photos.slice(0, SHOWN_PHOTOS).map((f, i) => <Tirage key={f.id} index={start + i} title={photoName(f) || "Chez vous"} alt={photoName(f) || `Chez vous, photo ${i + 1}`} photo={f.photo_url} to={GALLERY} />)}
      {photos.length === 0
        ? <Tirage index={1} title="Votre maison" action="Ajouter une photo" art={gardes} to={GALLERY} />
        : photos.length < 3 && <Tirage index={2} title={photos.some(showsBedroom) ? "Une autre pièce" : "La chambre du gardien"} action="Ajouter une photo" to={GALLERY} />}
    </>
  );
}
