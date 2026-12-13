import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Column, Container, Html, Img, Preview, Row, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { formatFirstName } from '../format-first-name.ts'
import type { TemplateEntry } from './registry.ts'

// Lot CLE7b puis CLE8 (10/12/2026) : email d'annonce de « Les clés », envoyé
// une fois le jour de l'ouverture aux membres actifs, sur accord de Jérémie
// (non envoyé à ce jour). Maquette « Email d'annonce v2 · l'effet d'annonce »
// du canevas https://claude.ai/artifact/HPTAbXTZHBwaj1A5VYftdR : d'abord la
// nouveauté (« Vos gestes ont maintenant leurs clés »), puis à quoi ça sert en
// trois points, puis la partie personnelle (grade de départ, raisons, chiffres
// du carnet, palier suivant), puis « Ouvrir mon centre de récompenses » (lot CLE12).
// Tout est calculé pour le membre ; un champ vide ou à zéro retire sa ligne.
// Signé Elisa et Jérémie, réponse lue par les fondateurs (FOUNDER_CAMPAIGN_TEMPLATES).

export const LANCEMENT_CLES_TEMPLATE = 'lancement-les-cles'
const SITE = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=lancement_les_cles'

const GRADES: Record<number, { name: string; slug: string }> = {
  1: { name: 'Nouvelle tête', slug: 'nouvelle-tete' },
  2: { name: 'Visage connu', slug: 'visage-connu' },
  3: { name: 'Figure du quartier', slug: 'figure-du-quartier' },
  4: { name: 'Pilier', slug: 'pilier' },
  5: { name: 'Légende', slug: 'legende' },
  6: { name: 'Maire de cœur', slug: 'maire-de-coeur' },
}

export function launchGrade(level?: number) {
  const l = Math.max(1, Math.min(6, Math.round(Number(level) || 1)))
  return { level: l, ...GRADES[l] }
}

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`

/** « Votre carnet compte déjà 4 animaux gardés, 5 cartes et 3 timbres. » Rien sans chiffre. */
export function carnetCountsLine(d: { animals?: number | null; cards?: number | null; stamps?: number | null }): string | null {
  const parts: string[] = []
  const a = Math.max(0, Number(d.animals) || 0)
  const c = Math.max(0, Number(d.cards) || 0)
  const s = Math.max(0, Number(d.stamps) || 0)
  if (a > 0) parts.push(plural(a, 'animal gardé', 'animaux gardés'))
  if (c > 0) parts.push(plural(c, 'carte', 'cartes'))
  if (s > 0) parts.push(plural(s, 'timbre', 'timbres'))
  if (parts.length === 0) return null
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} et ${parts[parts.length - 1]}`
  return `Votre carnet compte déjà ${list}.`
}

interface Props {
  firstName?: string
  level?: number
  /** « vos 2 gardes et votre profil complet », sans majuscule ni point. */
  because?: string | null
  animals?: number | null
  cards?: number | null
  stamps?: number | null
  /** « Plus que 73 points avant Figure du quartier. », calculé à l'envoi. */
  nextLine?: string | null
  /** Valeur de keys_region pour le timbre du bandeau ; repli Auvergne-Rhône-Alpes. */
  region?: string | null
}

const POINTS: Array<{ n: string; title: string; text: string }> = [
  { n: '1', title: 'Un grade sur votre profil.', text: "Six grades, de Nouvelle tête à Maire de cœur. Celles et ceux qui vous confient leur maison voient d'un coup d'œil que vous êtes connu ici." },
  { n: '2', title: 'Une collection à vous.', text: 'Votre ménagerie, vos cartes, un timbre par commune sur votre carte de France : la mémoire de vos gardes.' },
  { n: '3', title: 'Pour le plaisir.', text: 'Le jeu suit ce que vous faites déjà. Vos points restent visibles de vous seul.' },
]

const Email = ({ firstName, level, because, animals, cards, stamps, nextLine, region }: Props) => {
  const name = formatFirstName((firstName || '').trim())
  const g = launchGrade(level)
  const reason = typeof because === 'string' && because.trim() ? because.trim() : null
  const counts = carnetCountsLine({ animals, cards, stamps })
  const next = typeof nextLine === 'string' && nextLine.trim() ? nextLine.trim() : null
  const stampRegion = region && region !== 'inconnue' && region !== 'outre_mer' ? region : 'auvergne_rhone_alpes'

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Nous venons d'ouvrir le carnet des clés : chaque garde, chaque coup de main, chaque sortie y laisse sa trace.</Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />

          <Section style={hero}>
            <Text style={eyebrow}>NOUVEAU SUR GUARDIENS</Text>
            <Row>
              <Column style={{ width: '30%', verticalAlign: 'bottom' as const }}>
                <Img src={`${SITE}/cles/cle-2-visage-connu-320.webp`} alt="" width="120" height="120" style={{ display: 'block' }} />
              </Column>
              <Column style={{ width: '34%', verticalAlign: 'bottom' as const }}>
                <Img src={`${SITE}/cles/cle-6-maire-de-coeur-320.webp`} alt="" width="150" height="150" style={{ display: 'block' }} />
              </Column>
              <Column style={{ width: '20%', verticalAlign: 'middle' as const }}>
                <Img src={`${SITE}/cles/cartes/chien_garde.webp`} alt="" width="88" height="88" style={cardImg} />
              </Column>
              <Column style={{ width: '16%', verticalAlign: 'bottom' as const }}>
                <Img src={`${SITE}/cles/timbres/${stampRegion}.webp`} alt="" width="72" height="72" style={{ display: 'block' }} />
              </Column>
            </Row>
            <Text style={h1} className="em-h1">Vos gestes ont maintenant leurs clés</Text>
            <Text style={lead}>
              Nous venons d'ouvrir le carnet des clés. Chaque garde, chaque coup de main, chaque sortie y laisse sa trace, et votre carnet se remplit tout seul.
            </Text>
          </Section>

          <Section style={{ padding: '22px 6px 4px' }}>
            <Text style={h2}>À quoi ça sert ?</Text>
            {POINTS.map((p) => (
              <Row key={p.n} style={{ marginBottom: '12px' }}>
                <Column style={{ width: '46px', verticalAlign: 'top' as const }}>
                  <Text style={num}>{p.n}</Text>
                </Column>
                <Column style={{ verticalAlign: 'top' as const }}>
                  <Text style={pointText}><strong style={{ color: '#1D1B16' }}>{p.title}</strong> {p.text}</Text>
                </Column>
              </Row>
            ))}
          </Section>

          <Section style={personal}>
            <Row>
              <Column style={{ width: '128px', verticalAlign: 'middle' as const }}>
                <Img src={`${SITE}/cles/cle-${g.level}-${g.slug}-320.webp`} alt={`Clé du grade ${g.name}`} width="116" height="116" style={{ display: 'block' }} />
              </Column>
              <Column style={{ verticalAlign: 'middle' as const }}>
                <Text style={askName}>{name ? `Et vous, ${name} ?` : 'Et vous ?'}</Text>
                <Text style={startTitle}>Vous partez de {g.name}</Text>
                {reason && <Text style={small}>Grâce à {reason}.</Text>}
                {counts && <Text style={small}>{counts}</Text>}
                {next && <Text style={muted}>{next}</Text>}
              </Column>
            </Row>
          </Section>

          <Section style={{ textAlign: 'center' as const, padding: '22px 0 0' }}>
            <Button style={button} href={`${SITE}/recompenses?${UTM}&utm_content=carnet`}>Ouvrir mon centre de récompenses</Button>
            <Text style={hint}>Il vous attend aussi sur Guardiens : la petite clé « Mes clés », près de votre photo.</Text>
          </Section>

          <Text style={ps}>PS : un geste semble manquer dans votre carnet ? Répondez à cet email, nous regardons.</Text>
          <Text style={sig}>Elisa et Jérémie</Text>

          <LegalFooter
            purpose="l'annonce d'une nouveauté de Guardiens"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message une seule fois, en tant que membre actif de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

const main = { backgroundColor: '#EFE8DD', fontFamily: "'Outfit', Arial, sans-serif" }
const container = { padding: '24px 18px', maxWidth: '600px', margin: '0 auto' }
const hero = { backgroundColor: '#FBF6EC', borderRadius: '6px 26px 6px 26px', padding: '26px 30px 28px', boxShadow: '0 8px 18px rgba(90, 60, 30, 0.10)' }
const eyebrow = { margin: '0 0 12px', fontSize: '12px', fontWeight: '700' as const, letterSpacing: '1.6px', color: '#8A5D3B' }
const cardImg = { display: 'block', backgroundColor: '#FFFFFF', padding: '5px', borderRadius: '8px', boxShadow: '0 6px 14px rgba(60,40,20,0.16)' }
const h1 = { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '36px', lineHeight: '1.1', fontWeight: '700' as const, color: '#1D1B16', margin: '18px 0 10px' }
const lead = { fontSize: '16.5px', lineHeight: '1.55', color: '#3D3A33', margin: 0 }
const h2 = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '23px', fontWeight: '500' as const, color: '#2C6D50', margin: '0 0 12px' }
const num = { margin: 0, width: '32px', height: '32px', lineHeight: '30px', textAlign: 'center' as const, borderRadius: '99px', border: '1.5px solid #B8892F', backgroundColor: '#FBF6EC', color: '#8A5D3B', fontFamily: "'Playfair Display', Georgia, serif", fontWeight: '700' as const, fontSize: '15px' }
const pointText = { margin: 0, fontSize: '15px', lineHeight: '1.5', color: '#3D3A33' }
const personal = { backgroundColor: '#FBF6EC', border: '1.5px dashed #C9B394', borderRadius: '6px 26px 6px 26px', padding: '20px 22px', margin: '8px 0 0' }
const askName = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '19px', color: '#8A5D3B', margin: '0 0 2px' }
const startTitle = { fontFamily: "'Playfair Display', Georgia, serif", fontWeight: '700' as const, fontSize: '26px', lineHeight: '1.15', color: '#1D1B16', margin: '0 0 6px' }
const small = { fontSize: '14.5px', lineHeight: '1.45', color: '#3D3A33', margin: '0 0 4px' }
const muted = { fontSize: '13.5px', lineHeight: '1.45', color: '#6B645A', margin: '4px 0 0' }
const button = { backgroundColor: '#2C6D50', color: '#FAF8F5', padding: '15px 32px', borderRadius: '99px', fontSize: '17px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block' }
const hint = { fontSize: '13px', lineHeight: '1.5', color: '#6B645A', margin: '12px 0 0' }
const ps = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '15.5px', lineHeight: '1.5', color: '#3D3A33', margin: '24px 6px 6px' }
const sig = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '19px', color: '#2C6D50', margin: '0 6px 8px' }

export const template: TemplateEntry = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const name = typeof d?.firstName === 'string' && d.firstName.trim() ? formatFirstName(d.firstName.trim()) : null
    return name ? `${name}, vos gestes ont maintenant leurs clés` : 'Vos gestes ont maintenant leurs clés'
  },
  displayName: "Lancement de Les clés : annonce des fondateurs (une fois)",
  previewData: {
    firstName: 'Camille',
    level: 2,
    because: 'vos 2 gardes et votre profil complet',
    animals: 4,
    cards: 5,
    stamps: 3,
    nextLine: 'Plus que 73 points avant Figure du quartier.',
    region: 'auvergne_rhone_alpes',
  },
}
