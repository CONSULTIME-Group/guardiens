// Lot REL5 (22/12/2026) : textes des relances de profil (profil incomplet,
// photo de profil, galerie, code postal). Le membre voit sa propre fiche,
// emplacements vides en pointillés. Aucun chiffre inventé : un compte absent
// retire la phrase.
import { cleanName, withName } from './rel4-copy.ts'

export const REL5_ASK = 'Une question ? Répondez à cet email, nous lisons tout.'

/** Présentation du membre, coupée proprement pour tenir dans la fiche. */
export function bioExcerpt(bio: unknown, max = 170): string | null {
  if (typeof bio !== 'string') return null
  const flat = bio.replace(/\s+/g, ' ').trim()
  if (flat.length < 20) return null
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  const stop = cut.lastIndexOf(' ')
  return `${cut.slice(0, stop > 80 ? stop : max).replace(/[\s,;:.]+$/, '')}…`
}

/* Profil incomplet (J+3) */
export const INC_H1 = 'Votre fiche, telle qu’un propriétaire la voit'
export const INC_INTRO = 'quand une annonce vous plaît, la personne qui l’a publiée ouvre votre fiche avant de vous répondre. Voici la vôtre aujourd’hui.'
export const INC_WHY = 'Une photo de vous et trois lignes, et elle sait à qui elle confie sa maison ou son jardin.'
export const INC_AFTER = 'Deux minutes depuis votre téléphone. Votre profil prêt, vous répondez aux annonces.'
export function incSubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'voici votre fiche vue par un propriétaire')
}

/* Photo de profil */
export const PHOTO_H1 = 'Un visage, et on vous écrit'
export function photoIntro(hasBio: boolean): string {
  return hasBio
    ? 'votre présentation est en ligne. Il manque votre photo : c’est elle que les propriétaires regardent en premier.'
    : 'il manque votre photo sur votre fiche : c’est elle que les propriétaires regardent en premier.'
}
export const PHOTO_TIPS = [
  'Votre visage, de face, bien visible.',
  'La lumière du jour, près d’une fenêtre.',
  'Une photo récente, prise au téléphone.',
] as const
export function photoSubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'un visage et on vous écrit')
}

/* Galerie */
export const GALLERY_H1 = 'Montrez votre univers'
export const GALLERY_INTRO = 'votre présentation se lit bien. Une photo dans votre galerie, et un propriétaire vous imagine déjà chez lui.'
export const GALLERY_IDEAS = ['Un animal que vous avez gardé', 'Vous, en balade', 'Votre jardin'] as const
export const GALLERY_GOOGLE = 'Avec une photo, votre fiche se trouve aussi depuis Google : les propriétaires de votre ville tombent sur vous en cherchant un gardien.'
export function gallerySubject(d: Record<string, any>): string {
  return withName(d?.firstName, 'montrez votre univers')
}

/* Code postal (trois envois au plus, un texte par envoi) */
export const CP_H1 = 'Votre code postal, et les annonces viennent à vous'
export function cpIntro(rang: unknown): string {
  const intros = [
    'avec votre code postal, nous vous montrons les annonces à proximité et vos alertes vous préviennent dès qu’une nouvelle arrive.',
    'il manque votre code postal pour trier les annonces autour de chez vous et régler vos alertes.',
    'un dernier mot sur votre code postal : il suffit à vous montrer les annonces à proximité.',
  ]
  const n = typeof rang === 'number' ? rang : 1
  return intros[Math.min(Math.max(n, 1), 3) - 1]
}
/** « 25 gardes et 5 coups de main sont ouverts aujourd’hui. » Null quand le compte est vide. */
export function cpCountLine(sits: unknown, missions: unknown): string | null {
  const s = typeof sits === 'number' && sits > 0 ? Math.floor(sits) : 0
  const m = typeof missions === 'number' && missions > 0 ? Math.floor(missions) : 0
  if (s === 0 && m === 0) return null
  const parts: string[] = []
  if (s > 0) parts.push(s === 1 ? 'une garde' : `${s} gardes`)
  if (m > 0) parts.push(m === 1 ? 'un coup de main' : `${m} coups de main`)
  const many = s + m > 1
  const verb = many ? (m === 0 ? 'sont ouvertes' : 'sont ouverts') : (s === 1 ? 'est ouverte' : 'est ouvert')
  const which = many ? (m === 0 ? 'celles qui sont' : 'ceux qui sont') : (s === 1 ? 'celle qui est' : 'celui qui est')
  const body = parts.join(' et ')
  return `${body.charAt(0).toLocaleUpperCase('fr-FR')}${body.slice(1)} ${verb} aujourd’hui. Votre code postal trie ${which} près de chez vous.`
}
export function cpSubject(d: Record<string, any>): string {
  return withName(cleanName(d?.prenom) || d?.firstName, 'votre code postal et les annonces viennent à vous')
}
