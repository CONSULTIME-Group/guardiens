// Lot REL2 (22/12/2026) : pièces communes des relances signées des
// fondateurs (maquettes https://claude.ai/artifact/RfaJgPBsxFEVcXbGMHpwtv).
// Aquarelle en tête, visages des gardiens à proximité, page de calendrier
// du départ, bouton au coup de pinceau, signature Elisa et Jérémie.
// Images servies par le site (public/email) : PNG, lisibles par Outlook.

import * as React from 'npm:react@18.3.1'
import { Column, Img, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ANNONCE_TAG, type AnnonceCard, type AnnonceKind } from '../nearby-annonces.ts'

const IMG = 'https://guardiens.fr/email'
export const RELANCE_CREAM = '#FAF8F5'
export const RELANCE_INK = '#1D1B16'
export const RELANCE_TEXT = '#453F38'
export const RELANCE_SOFT = '#5C554B'
export const RELANCE_PINE = '#2C6D50'
const PINE_DARK = '#235741'
const LINE = '#EDE7DE'
export const RELANCE_SERIF = "'Playfair Display', Georgia, serif"
export const RELANCE_SANS = "'Outfit', Arial, sans-serif"

/** Aquarelles des emails : une par situation, pour varier d'un email à l'autre. */
export const EMAIL_ART = {
  porte: { w: 280, h: 277, alt: 'Aquarelle : une porte verte, un chien assis sur le seuil, un chat à la fenêtre' },
  cles: { w: 280, h: 206, alt: 'Aquarelle : un trousseau de clés posé sur un carnet ouvert' },
  sac: { w: 280, h: 204, alt: 'Aquarelle : un sac de voyage, une laisse et une gamelle' },
  chat: { w: 270, h: 254, alt: 'Aquarelle : un chat roux endormi sur un coussin devant une porte' },
  calendrier: { w: 280, h: 199, alt: 'Aquarelle : un calendrier de bureau, un crayon et une plante' },
  rencontre: { w: 211, h: 280, alt: 'Aquarelle : deux personnes se remettent des clés devant une porte, un chien entre elles' },
  lettre: { w: 270, h: 262, alt: 'Aquarelle : une enveloppe et un bouquet de fleurs des champs' },
  arrivee: { w: 280, h: 276, alt: 'Aquarelle : une personne arrive avec son sac devant une maison, un chien sur le seuil' },
  promenade: { w: 184, h: 280, alt: 'Aquarelle : une personne promène un chien en laisse' },
  chaises: { w: 280, h: 168, alt: 'Aquarelle : deux chaises de jardin autour d’une table, deux tasses, un chien endormi dessous' },
  'envie-coup': { w: 216, h: 176, alt: 'Aquarelle : deux personnes dans un potager, l’une tend à l’autre un panier de légumes' },
} as const
export type EmailArtKey = keyof typeof EMAIL_ART

export const EmailArt = ({ name }: { name: EmailArtKey }) => {
  const art = EMAIL_ART[name]
  return (
    <Section style={{ textAlign: 'center' as const, margin: '0 0 6px' }}>
      <Img src={`${IMG}/art/${name}.png`} width={art.w} height={art.h} alt={art.alt} style={{ display: 'block', margin: '0 auto', maxWidth: '78%', height: 'auto' }} />
    </Section>
  )
}

export interface RelanceFace { id: string; first_name: string; avatar_url?: string; distance_km: number; url?: string }

/** Jusqu'à trois gardiens à proximité, tous avec leur photo (règle REL2, owner-noel-audience pickThree). */
export const NearbyFaces = ({ faces, others }: { faces: RelanceFace[]; others?: { strong: string; rest: string } | null }) => {
  const shown = faces.filter(f => f.avatar_url && f.first_name).slice(0, 3)
  if (shown.length === 0 && !others) return null
  return (
    <Section style={facesCard}>
      {shown.length > 0 ? (
        <>
          <Text style={facesTitle}>Ils sont à proximité</Text>
          <Row>
            {shown.map(f => (
              <Column key={f.id} align="center" style={{ width: `${Math.floor(100 / shown.length)}%`, verticalAlign: 'top' }}>
                <Img src={f.avatar_url} width="68" height="68" alt={`Portrait de ${f.first_name}`} style={faceImg} />
                <Text style={faceName}>{f.first_name}</Text>
                <Text style={faceKm}>{f.distance_km < 1 ? 'à moins de 1 km' : `à ${f.distance_km} km`}</Text>
              </Column>
            ))}
          </Row>
        </>
      ) : null}
      {others ? (
        <Text style={{ ...facesOthers, margin: shown.length > 0 ? '14px 0 0' : '0' }}>
          {others.strong ? <strong style={{ fontWeight: 600 }}>{others.strong}</strong> : null}{others.strong ? ' ' : ''}{others.rest}
        </Text>
      ) : null}
    </Section>
  )
}

export const DepartureTile = ({ day, month, title, line, urgent }: { day: string; month: string; title: string; line: string; urgent?: boolean }) => {
  const bg = urgent ? '#F6E7D8' : '#E6EFE9'
  const fg = urgent ? '#6E4526' : PINE_DARK
  return (
    <Section style={{ backgroundColor: bg, borderRadius: '16px', padding: '12px 16px', margin: '0 0 18px' }}>
      <Row>
        <Column style={{ width: '54px', verticalAlign: 'middle' }}>
          <div style={{ width: '54px', backgroundColor: '#FFFFFF', borderRadius: '10px', overflow: 'hidden', textAlign: 'center' as const }}>
            <div style={{ backgroundColor: fg, color: '#FFFFFF', fontFamily: RELANCE_SANS, fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' as const, padding: '3px 0', lineHeight: '15px' }}>{month}</div>
            <div style={{ fontFamily: RELANCE_SERIF, fontWeight: 700, fontSize: '24px', lineHeight: '32px', color: RELANCE_INK }}>{day}</div>
          </div>
        </Column>
        <Column style={{ paddingLeft: '14px', verticalAlign: 'middle' }}>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 600, color: fg, margin: 0, lineHeight: '1.3' }}>{title}</Text>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15px', color: fg, margin: '2px 0 0', lineHeight: '1.35' }}>{line}</Text>
        </Column>
      </Row>
    </Section>
  )
}

/** Bouton au coup de pinceau ; un lecteur sans image de fond garde un bouton vert plein. */
export const PaintedButton = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Section style={{ textAlign: 'center' as const, margin: '0 0 12px' }}>
    <a href={href} style={painted}>{children}</a>
  </Section>
)

export const FoundersSignature = () => (
  <Section style={{ textAlign: 'center' as const, margin: '10px 0 0' }}>
    <Row style={{ width: 'auto', margin: '0 auto' }}>
      <Column style={{ width: '50px' }}>
        <Img src={`${IMG}/elisa.jpg`} width="50" height="50" alt="Elisa" style={{ borderRadius: '50%', display: 'block', border: '2px solid #FFFFFF' }} />
      </Column>
      <Column style={{ width: '40px' }}>
        <Img src={`${IMG}/jeremie.jpg`} width="50" height="50" alt="Jérémie" style={{ borderRadius: '50%', display: 'block', border: '2px solid #FFFFFF', marginLeft: '-12px' }} />
      </Column>
      <Column style={{ paddingLeft: '12px', verticalAlign: 'middle', textAlign: 'left' as const }}>
        <Text style={{ fontFamily: RELANCE_SERIF, fontStyle: 'italic' as const, fontSize: '20px', color: RELANCE_INK, margin: 0, lineHeight: '1.2' }}>Elisa et Jérémie</Text>
        <Text style={{ fontFamily: RELANCE_SANS, fontSize: '14px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.3' }}>Fondateurs de Guardiens</Text>
      </Column>
    </Row>
  </Section>
)

/** Styles de texte communs aux relances signées des fondateurs. */
export const relanceMain = { backgroundColor: RELANCE_CREAM, fontFamily: RELANCE_SANS, margin: 0, padding: '16px 0' }
export const relanceContainer = { padding: '20px 22px 24px', maxWidth: '560px', margin: '0 auto', backgroundColor: RELANCE_CREAM }
export const relanceEyebrow = {
  fontSize: '13px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' as const,
  color: '#8A5D3B', textAlign: 'center' as const, margin: '0 0 8px',
}
export const relanceH1 = {
  fontFamily: RELANCE_SERIF, fontSize: '30px', fontWeight: 600, color: RELANCE_INK,
  lineHeight: '1.18', textAlign: 'center' as const, margin: '0 0 16px',
}
export const relanceText = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.55', textAlign: 'center' as const, margin: '0 0 18px' }
export const relanceSmall = { fontSize: '16px', color: RELANCE_SOFT, lineHeight: '1.55', textAlign: 'center' as const, margin: '0 0 12px' }
export const relanceRule = { borderColor: '#E5DED3', width: '70%', margin: '6px auto 16px' }
export const relanceLink = { color: RELANCE_PINE, fontWeight: 500, textDecoration: 'underline' }

/** Étapes numérotées (bienvenue du propriétaire). */
export const StepsCard = ({ steps }: { steps: Array<{ title: string; line: string }> }) => (
  <Section style={{ ...facesCard, padding: '8px 18px' }}>
    {steps.map((step, i) => (
      <Row key={step.title} style={{ margin: '10px 0' }}>
        <Column style={{ width: '40px', verticalAlign: 'middle' }}>
          <div style={{ width: '40px', height: '40px', lineHeight: '40px', borderRadius: '50%', backgroundColor: '#E6EFE9', color: PINE_DARK, fontFamily: RELANCE_SERIF, fontWeight: 700, fontSize: '20px', textAlign: 'center' as const }}>{i + 1}</div>
        </Column>
        <Column style={{ paddingLeft: '14px', verticalAlign: 'middle' }}>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.3' }}>{step.title}</Text>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.4' }}>{step.line}</Text>
        </Column>
      </Row>
    ))}
  </Section>
)

/** Ce que Guardiens propose en plus de la garde : coups de main, sorties, guides de balades. */
export const ALSO_NEARBY = [
  { key: 'entraide', title: 'Un coup de main', line: 'Jardin, potager, courses, trajets : demandez ou proposez.', path: '/petites-missions' },
  { key: 'sorties', title: 'Une sortie', line: 'Jeux de société, balade : rejoignez les membres à proximité.', path: '/sorties' },
  { key: 'guides', title: 'Où promener son chien', line: 'Les guides de balades, ville par ville.', path: '/guides' },
] as const
export const alsoHref = (path: string, utm?: string) => `https://guardiens.fr${path}${utm ? `?${utm}` : ''}`

export const AlsoNearby = ({ utm }: { utm?: string }) => (
  <Section style={{ margin: '4px 0 14px' }}>
    <Text style={facesTitle}>Et aussi, près de chez vous</Text>
    {ALSO_NEARBY.map(item => (
      <Section key={item.key} style={{ borderTop: `1px solid ${LINE}`, padding: '12px 0' }}>
        <a href={alsoHref(item.path, utm)} style={{ textDecoration: 'none' }}>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.3' }}>{item.title}</Text>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.4' }}>{item.line}</Text>
        </a>
      </Section>
    ))}
  </Section>
)

/** Signature d'une lettre écrite par Jérémie seul. */
export const JeremieSignature = ({ role, align = 'center' }: { role?: string; align?: 'left' | 'center' } = {}) => (
  <Section style={{ margin: '10px 0 0' }}>
    <Row align={align} style={{ width: 'auto' }}>
      <Column style={{ width: '54px' }}>
        <Img src={`${IMG}/jeremie.jpg`} width="54" height="54" alt="Jérémie" style={{ borderRadius: '50%', display: 'block', border: '2px solid #FFFFFF' }} />
      </Column>
      <Column style={{ paddingLeft: '12px', verticalAlign: 'middle' }}>
        <Text style={{ fontFamily: RELANCE_SERIF, fontStyle: 'italic' as const, fontSize: '22px', color: RELANCE_INK, margin: 0, lineHeight: '1.2' }}>Jérémie</Text>
        <Text style={{ fontFamily: RELANCE_SANS, fontSize: '14px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.3' }}>{role || 'Cofondateur de Guardiens'}</Text>
      </Column>
    </Row>
  </Section>
)

const facesCard = { backgroundColor: '#FFFFFF', border: `1px solid ${LINE}`, borderRadius: '20px', padding: '18px 14px', margin: '0 0 14px' }
const facesTitle = {
  fontFamily: RELANCE_SERIF, fontStyle: 'italic' as const, fontSize: '19px', color: PINE_DARK, textAlign: 'center' as const,
  margin: '0 auto 14px', padding: '5px 0', lineHeight: '1.3',
  backgroundImage: `url(${IMG}/trait-sauge.png)`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '230px 100%',
}
const faceImg = { borderRadius: '50%', display: 'block', margin: '0 auto', border: '3px solid #FFFFFF' }
const faceName = { fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '17px', color: RELANCE_INK, margin: '6px 0 0', textAlign: 'center' as const, lineHeight: '1.25' }
const faceKm = { fontFamily: RELANCE_SANS, fontSize: '14px', color: RELANCE_SOFT, margin: '2px 0 0', textAlign: 'center' as const, lineHeight: '1.3' }
const facesOthers = { fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_TEXT, textAlign: 'center' as const, lineHeight: '1.45' }
const painted = {
  display: 'block',
  maxWidth: '340px',
  margin: '0 auto',
  backgroundColor: RELANCE_PINE,
  backgroundImage: `url(${IMG}/pinceau.jpg)`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'center',
  backgroundSize: '100% 100%',
  color: '#FFFFFF',
  fontFamily: RELANCE_SERIF,
  fontWeight: 600,
  fontSize: '20px',
  textDecoration: 'none',
  padding: '19px 20px 17px',
  borderRadius: '12px',
}

/* ── Lot REL4 : cartes d'annonce (garde, coup de main, sortie, balade) ───── */

/**
 * Photo d'un membre recadrée par le service d'images du stockage : JPEG pour
 * un lecteur sans WebP (Outlook), poids réduit. Une adresse d'une autre
 * origine est rendue telle quelle.
 */
export function emailImage(url: string | null | undefined, width: number, height: number): string | null {
  if (typeof url !== 'string' || !/^https:\/\//.test(url)) return null
  const marker = '/storage/v1/object/public/'
  if (!url.includes(marker)) return url
  const base = url.split('?')[0].replace(marker, '/storage/v1/render/image/public/')
  return `${base}?width=${width}&height=${height}&resize=cover&quality=72`
}

const TAG_COLORS: Record<AnnonceKind, { bg: string; fg: string }> = {
  garde: { bg: '#E6EFE9', fg: PINE_DARK },
  'coup-de-main': { bg: '#F6E7DA', fg: '#7A4A24' },
  sortie: { bg: '#EFEADF', fg: RELANCE_SOFT },
  balade: { bg: '#EFEADF', fg: RELANCE_SOFT },
  'sortie-invite': { bg: '#EFEADF', fg: RELANCE_SOFT },
}

const AnnonceTag = ({ kind }: { kind: AnnonceKind }) => (
  <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '999px', backgroundColor: TAG_COLORS[kind].bg, color: TAG_COLORS[kind].fg, fontFamily: RELANCE_SANS, fontSize: '12.5px', fontWeight: 600, lineHeight: '1.5' }}>
    {ANNONCE_TAG[kind]}
  </span>
)

/** Vignette d'une annonce sans photo de membre : une aquarelle déjà servie par le site. */
const KIND_ART: Partial<Record<AnnonceKind, { src: string; w: number; h: number }>> = {
  balade: { src: `${IMG}/art/promenade.png`, w: 54, h: 82 },
  'sortie-invite': { src: `${IMG}/art/chaises.png`, w: 86, h: 52 },
}

const annonceWhere = { fontFamily: RELANCE_SANS, fontSize: '15px', color: PINE_DARK, margin: '2px 0 0', lineHeight: '1.35' }
const annonceWhen = { fontFamily: RELANCE_SANS, fontSize: '15px', color: RELANCE_SOFT, margin: '1px 0 0', lineHeight: '1.35' }

/** La première annonce, en grand : photo, étiquette, titre, lieu, dates. */
export const AnnonceBig = ({ card }: { card: AnnonceCard }) => {
  const photo = emailImage(card.imageUrl, 1032, 400)
  return (
    <Section style={{ backgroundColor: '#FFFFFF', border: `1px solid ${LINE}`, borderRadius: '20px', margin: '0 0 12px' }}>
      {photo ? (
        <a href={card.url} style={{ textDecoration: 'none' }}>
          <Img src={photo} width="516" alt={`Photo de l’annonce : ${card.title}`} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '19px 19px 0 0' }} />
        </a>
      ) : null}
      <Section style={{ padding: '14px 18px 16px' }}>
        <a href={card.url} style={{ textDecoration: 'none' }}>
          <AnnonceTag kind={card.kind} />
          <Text style={{ fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '20px', color: RELANCE_INK, margin: '6px 0 0', lineHeight: '1.25' }}>{card.title}</Text>
          {card.where ? <Text style={{ ...annonceWhere, fontSize: '16px', fontWeight: 500 }}>{card.where}</Text> : null}
          {card.when ? <Text style={{ ...annonceWhen, fontSize: '16px' }}>{card.when}</Text> : null}
        </a>
      </Section>
    </Section>
  )
}

/** Une annonce en ligne : vignette, étiquette, titre, lieu, dates. */
export const AnnonceRow = ({ card }: { card: AnnonceCard }) => {
  const photo = emailImage(card.imageUrl, 184, 184)
  const art = KIND_ART[card.kind]
  return (
    <Section style={{ backgroundColor: '#FFFFFF', border: `1px solid ${LINE}`, borderRadius: '16px', padding: '10px', margin: '0 0 12px' }}>
      <Row>
        {photo || art ? (
          <Column style={{ width: '92px', verticalAlign: 'middle' }} align="center">
            <a href={card.url} style={{ textDecoration: 'none' }}>
              {photo
                ? <Img src={photo} width="92" height="92" alt={`Photo de l’annonce : ${card.title}`} style={{ display: 'block', borderRadius: '10px' }} />
                : <Img src={art!.src} width={art!.w} height={art!.h} alt="" style={{ display: 'block', margin: '0 auto' }} />}
            </a>
          </Column>
        ) : null}
        <Column style={{ paddingLeft: photo || art ? '14px' : '6px', verticalAlign: 'middle' }}>
          <a href={card.url} style={{ textDecoration: 'none' }}>
            <AnnonceTag kind={card.kind} />
            <Text style={{ fontFamily: RELANCE_SANS, fontSize: '16px', fontWeight: 600, color: RELANCE_INK, margin: '4px 0 0', lineHeight: '1.3' }}>{card.title}</Text>
            {card.where ? <Text style={annonceWhere}>{card.where}</Text> : null}
            {card.when ? <Text style={annonceWhen}>{card.when}</Text> : null}
          </a>
        </Column>
      </Row>
    </Section>
  )
}

/** Jusqu'à trois annonces : la première en grand (ou toutes en ligne), dans l'ordre reçu. */
export const AnnonceList = ({ cards, compact }: { cards?: AnnonceCard[] | null; compact?: boolean }) => {
  const list = (Array.isArray(cards) ? cards : []).filter((c) => c && c.title && c.url).slice(0, 3)
  if (list.length === 0) return null
  return (
    <Section style={{ margin: '0 0 6px' }}>
      {list.map((card, i) => (i === 0 && !compact
        ? <AnnonceBig key={`${card.kind}-${i}`} card={card} />
        : <AnnonceRow key={`${card.kind}-${i}`} card={card} />))}
    </Section>
  )
}

/** Titre de section au trait de pinceau sauge. */
export const BrushTitle = ({ children }: { children: React.ReactNode }) => <Text style={facesTitle}>{children}</Text>

/** Repli des gabarits gardien : anciennes données `nearbySits` converties en cartes de garde. */
export function annoncesFromProps(
  annonces: AnnonceCard[] | null | undefined,
  nearbySits: Array<{ title?: string; city?: string | null; startDate?: string | null; endDate?: string | null; distanceKm?: number | null; url?: string }> | null | undefined,
): AnnonceCard[] {
  if (Array.isArray(annonces) && annonces.length > 0) return annonces.slice(0, 3)
  return (Array.isArray(nearbySits) ? nearbySits : []).filter((s) => s && s.title && s.url).slice(0, 3).map((s) => ({
    kind: 'garde' as const,
    title: s.title as string,
    where: [s.city, typeof s.distanceKm === 'number' ? `à ${s.distanceKm} km de chez vous` : null].filter(Boolean).join(' · ') || null,
    when: s.startDate && s.endDate ? `Du ${s.startDate} au ${s.endDate}` : null,
    imageUrl: null,
    url: s.url as string,
    distanceKm: typeof s.distanceKm === 'number' ? s.distanceKm : null,
  }))
}

/* ── Lot REL5 : la fiche du membre, emplacements vides en pointillés ─────── */

const dashed = { border: '2px dashed #C9B8A5', backgroundColor: RELANCE_CREAM, color: '#8A5D3B', fontFamily: RELANCE_SANS, fontWeight: 600 }

/**
 * « Votre fiche aujourd'hui » : prénom, ville, photo et présentation du
 * destinataire lui-même. Une donnée absente devient un emplacement en
 * pointillés. `gallery` ajoute trois cases vides, une idée par case.
 */
export const FichePreview = ({ firstName, city, avatarUrl, bio, gallery }: {
  firstName?: string | null; city?: string | null; avatarUrl?: string | null; bio?: string | null; gallery?: readonly string[] | null
}) => {
  const name = (firstName || '').trim()
  const place = (city || '').trim()
  const photo = emailImage(avatarUrl, 152, 152)
  return (
    <Section style={{ ...facesCard, padding: '18px' }}>
      <Text style={facesTitle}>Votre fiche aujourd'hui</Text>
      <Row>
        <Column style={{ width: '76px', verticalAlign: 'middle' }}>
          {photo
            ? <Img src={photo} width="76" height="76" alt={name ? `Portrait de ${name}` : 'Votre portrait'} style={{ display: 'block', borderRadius: '50%', border: '3px solid #FFFFFF' }} />
            : <div style={{ ...dashed, width: '72px', height: '72px', borderRadius: '50%', fontSize: '13px', lineHeight: '1.2', textAlign: 'center' as const }}><span style={{ display: 'block', paddingTop: '20px' }}>Votre<br />photo</span></div>}
        </Column>
        <Column style={{ paddingLeft: '14px', verticalAlign: 'middle' }}>
          <Text style={{ fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '21px', color: RELANCE_INK, margin: 0, lineHeight: '1.25' }}>{name || 'Vous'}</Text>
          {place ? <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15px', fontWeight: 500, color: PINE_DARK, margin: '2px 0 0', lineHeight: '1.3' }}>{place}</Text> : null}
        </Column>
      </Row>
      {bio
        ? <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15.5px', color: RELANCE_TEXT, margin: '14px 0 0', lineHeight: '1.5' }}>«&nbsp;{bio}&nbsp;»</Text>
        : <div style={{ ...dashed, borderRadius: '12px', padding: '12px 14px', margin: '14px 0 0', fontSize: '14.5px', fontWeight: 500, lineHeight: '1.4' }}>Vos trois lignes de présentation</div>}
      {gallery && gallery.length > 0 ? (
        <Row style={{ marginTop: '14px' }}>
          {gallery.slice(0, 3).map((idea, i) => (
            <Column key={idea} style={{ width: '33%', paddingLeft: i === 0 ? 0 : '4px', paddingRight: i === 2 ? 0 : '4px', verticalAlign: 'top' }}>
              <div style={{ ...dashed, borderRadius: '12px', height: '58px', padding: '8px 6px', fontSize: '13px', lineHeight: '1.25', textAlign: 'center' as const }}>{idea}</div>
            </Column>
          ))}
        </Row>
      ) : null}
    </Section>
  )
}

/** Conseils courts, un par ligne. */
export const TipsList = ({ tips }: { tips: readonly string[] }) => (
  <Section style={{ margin: '4px 0 14px' }}>
    {tips.map((tip) => (
      <Text key={tip} style={{ fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_TEXT, margin: '0 0 6px', lineHeight: '1.45' }}>
        <span style={{ color: RELANCE_PINE, fontWeight: 700 }}>•</span>&nbsp;&nbsp;{tip}
      </Text>
    ))}
  </Section>
)

/* ── Lot REL6 : la personne en tête des emails d'échanges ───────────────── */

/**
 * Carte d'un membre : portrait (ou initiale), prénom, ligne de lieu, et
 * l'extrait de ce qu'il a écrit. Chaque donnée absente raccourcit la carte.
 */
export const PersonCard = ({ name, line, avatarUrl, quote }: {
  name?: string | null; line?: string | null; avatarUrl?: string | null; quote?: string | null
}) => {
  const who = (name || '').trim() || 'Un membre'
  const photo = emailImage(avatarUrl, 136, 136)
  return (
    <Section style={{ ...facesCard, padding: '16px 18px' }}>
      <Row>
        <Column style={{ width: '68px', verticalAlign: 'middle' }}>
          {photo
            ? <Img src={photo} width="64" height="64" alt={`Portrait de ${who}`} style={{ display: 'block', borderRadius: '50%', border: '3px solid #FFFFFF' }} />
            : <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#E6EFE9', color: PINE_DARK, fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '28px', lineHeight: '64px', textAlign: 'center' as const }}>{who.charAt(0).toLocaleUpperCase('fr-FR')}</div>}
        </Column>
        <Column style={{ paddingLeft: '14px', verticalAlign: 'middle' }}>
          <Text style={{ fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '21px', color: RELANCE_INK, margin: 0, lineHeight: '1.25' }}>{who}</Text>
          {line ? <Text style={{ fontFamily: RELANCE_SANS, fontSize: '15px', fontWeight: 500, color: PINE_DARK, margin: '2px 0 0', lineHeight: '1.35' }}>{line}</Text> : null}
        </Column>
      </Row>
      {quote ? (
        <Text style={{ fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_TEXT, backgroundColor: '#F4EFE8', borderRadius: '4px 16px 16px 16px', padding: '12px 14px', margin: '12px 0 0', lineHeight: '1.5' }}>
          «&nbsp;{quote}&nbsp;»
        </Text>
      ) : null}
    </Section>
  )
}

const quickBtn = {
  display: 'block', textAlign: 'center' as const, textDecoration: 'none', padding: '12px 6px', borderRadius: '12px',
  border: '1.5px solid #CFC6B8', backgroundColor: '#FFFFFF', color: RELANCE_TEXT, fontFamily: RELANCE_SANS, fontSize: '15.5px', fontWeight: 600, lineHeight: '1.3',
}

/** Deux réponses en un clic, sous le bouton principal. Chaque lien ouvre une page de confirmation. */
export const QuickReplies = ({ intro, note, replies }: {
  intro: string; note: string; replies: Array<{ href?: string | null; label: string }>
}) => {
  const shown = replies.filter((r) => typeof r.href === 'string' && r.href)
  if (shown.length === 0) return null
  return (
    <Section style={{ margin: '6px 0 14px' }}>
      <Text style={{ ...relanceSmall, margin: '0 0 8px' }}>{intro}</Text>
      <Row>
        {shown.map((r, i) => (
          <Column key={r.label} style={{ width: `${100 / shown.length}%`, paddingLeft: i === 0 ? 0 : '5px', paddingRight: i === shown.length - 1 ? 0 : '5px', verticalAlign: 'top' }}>
            <a href={r.href as string} style={quickBtn}>{r.label}</a>
          </Column>
        ))}
      </Row>
      <Text style={{ fontFamily: RELANCE_SANS, fontSize: '13.5px', color: '#6B645A', textAlign: 'center' as const, margin: '8px 0 0', lineHeight: '1.45' }}>{note}</Text>
    </Section>
  )
}
