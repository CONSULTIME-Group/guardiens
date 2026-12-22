// Lot REL2 (22/12/2026) : pièces communes des relances signées des
// fondateurs (maquettes https://claude.ai/artifact/RfaJgPBsxFEVcXbGMHpwtv).
// Aquarelle en tête, visages des gardiens à proximité, page de calendrier
// du départ, bouton au coup de pinceau, signature Elisa et Jérémie.
// Images servies par le site (public/email) : PNG, lisibles par Outlook.

import * as React from 'npm:react@18.3.1'
import { Column, Img, Row, Section, Text } from 'npm:@react-email/components@0.0.22'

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
