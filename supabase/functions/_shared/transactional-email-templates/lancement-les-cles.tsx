import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Column, Container, Html, Img, Preview, Row, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import { formatFirstName } from '../format-first-name.ts'
import type { TemplateEntry } from './registry.ts'

// Lot CLE7b (10/12/2026) : email d'annonce de « Les clés », envoyé une fois le
// jour de l'ouverture aux membres actifs sur 90 jours, sur accord de Jérémie
// (« ne l'envoie pas pour le moment »). Maquette « Lancement des clés »
// (https://claude.ai/artifact/HPTAbXTZHBwaj1A5VYftdR), écran Email.
// Personnalisé à l'envoi : prénom, grade de départ et sa clé, ce qui a compté
// (deux raisons au plus, même règle que KeysStartCard), coin du membre et
// objectif de la saison, timbre de sa région. Rien d'inventé : un champ vide
// retire sa ligne. Signé Elisa et Jérémie, réponse lue par les fondateurs
// (FOUNDER_CAMPAIGN_TEMPLATES).

export const LANCEMENT_CLES_TEMPLATE = 'lancement-les-cles'
const SITE = 'https://guardiens.fr'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=lancement_les_cles'

const GRADES: Record<number, { name: string; slug: string; key: string }> = {
  1: { name: 'Nouvelle tête', slug: 'nouvelle-tete', key: 'une première clé' },
  2: { name: 'Visage connu', slug: 'visage-connu', key: 'la clé à votre nom' },
  3: { name: 'Figure du quartier', slug: 'figure-du-quartier', key: 'le double des clés' },
  4: { name: 'Pilier', slug: 'pilier', key: 'le trousseau' },
  5: { name: 'Légende', slug: 'legende', key: "la clé d'honneur" },
  6: { name: 'Maire de cœur', slug: 'maire-de-coeur', key: 'la clé de la ville' },
}

export function launchGrade(level?: number) {
  const l = Math.max(1, Math.min(6, Math.round(Number(level) || 1)))
  return { level: l, ...GRADES[l] }
}

interface Props {
  firstName?: string
  level?: number
  /** « vos 2 gardes et votre profil complet », sans majuscule ni point. */
  because?: string | null
  /** Coin du membre (guide le plus proche), facultatif. */
  coinCity?: string | null
  coinTarget?: number | null
  coinDone?: number | null
  /** Valeur de keys_region, pour le timbre. */
  region?: string | null
  seasonWord?: string | null
}

const Email = ({ firstName, level, because, coinCity, coinTarget, coinDone, region, seasonWord }: Props) => {
  const name = formatFirstName((firstName || '').trim())
  const g = launchGrade(level)
  const reason = typeof because === 'string' && because.trim() ? because.trim() : null
  const season = (seasonWord || 'hiver').trim()
  const coin = coinCity && typeof coinTarget === 'number' && coinTarget > 0 ? coinCity : null
  const done = Math.max(0, Number(coinDone) || 0)
  const stamp = region && region !== 'inconnue' && region !== 'outre_mer' ? `${SITE}/cles/timbres/${region}.webp` : null

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>
        {`Vous commencez ${g.name}. Chaque garde, chaque coup de main, chaque sortie compte désormais.`}
      </Preview>
      <Body style={main}>
        <Container style={container} className="em-container">
          <BrandHeader />

          <Section style={paper}>
            <Row>
              <Column style={{ width: '50%', verticalAlign: 'bottom' as const }}>
                <Img src={`${SITE}/cles/cle-${g.level}-${g.slug}-320.webp`} alt={`Clé du grade ${g.name}`} width="150" height="150" style={emblem} />
              </Column>
              <Column style={{ width: '50%', verticalAlign: 'bottom' as const, textAlign: 'right' as const }}>
                <Text style={tag}>NIVEAU {g.level}</Text>
              </Column>
            </Row>

            <Text style={small}>{name ? `${name}, vous commencez` : 'Vous commencez'}</Text>
            <Text style={h1} className="em-h1">{g.name}</Text>
            {reason ? (
              <Text style={lead}>Grâce à {reason}. {g.key.charAt(0).toUpperCase() + g.key.slice(1)} vous revient.</Text>
            ) : (
              <Text style={lead}>{g.key.charAt(0).toUpperCase() + g.key.slice(1)}, celle qu'on reçoit en arrivant. La suivante se gagne au premier geste.</Text>
            )}

            <Text style={text}>
              Sur Guardiens, chaque garde, chaque coup de main, chaque sortie compte désormais. Vos points font monter
              votre grade, de Nouvelle tête à Maire de cœur, et votre profil le montre. Les points, eux, restent visibles
              de vous seul.
            </Text>

            <Section style={ctaSection}>
              <Button style={button} href={`${SITE}/recompenses?${UTM}&utm_content=grade`}>Découvrir mon grade</Button>
            </Section>
          </Section>

          {coin ? (
            <Section style={coinBox}>
              <Row>
                {stamp ? (
                  <Column style={{ width: '76px', verticalAlign: 'top' as const }}>
                    <Img src={stamp} alt="" width="64" height="64" style={{ display: 'block' }} />
                  </Column>
                ) : null}
                <Column style={{ verticalAlign: 'top' as const }}>
                  <Text style={coinTitle}>Le coin de {coin}, cet {season}</Text>
                  <Text style={coinText}>
                    {done >= (coinTarget as number)
                      ? `Les ${coinTarget} gestes de la saison sont faits. Merci à celles et ceux qui les ont posés.`
                      : done > 0
                        ? `${done} geste${done > 1 ? 's' : ''} sur ${coinTarget} à moins de 15 km. Une annonce, un coup de main ou une balade, et le suivant est le vôtre.`
                        : `${coinTarget} gestes à faire ensemble à moins de 15 km. Le premier peut venir de vous : une annonce, un coup de main, une balade.`}
                  </Text>
                  <Text style={coinLinkLine}>
                    <a href={`${SITE}/recompenses?${UTM}&utm_content=coin`} style={link}>Voir le coin</a>
                  </Text>
                </Column>
              </Row>
            </Section>
          ) : null}

          <Section style={trio}>
            <Row>
              <Column style={trioCol}>
                <Text style={trioTitle}>Trois idées par semaine</Text>
                <Text style={trioText}>Choisies pour vous, près de chez vous.</Text>
              </Column>
              <Column style={trioCol}>
                <Text style={trioTitle}>Une carte par première fois</Text>
                <Text style={trioText}>Votre album se remplit tout seul.</Text>
              </Column>
              <Column style={trioCol}>
                <Text style={trioTitle}>Un timbre par commune</Text>
                <Text style={trioText}>Votre carte de France aussi.</Text>
              </Column>
            </Row>
          </Section>

          <Text style={ps}>
            PS : un geste vous semble oublié dans votre compte ? Répondez à cet email, nous regardons.
          </Text>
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
const container = { padding: '24px 18px', maxWidth: '580px', margin: '0 auto' }
const paper = { backgroundColor: '#FBF6EC', borderRadius: '6px 22px 6px 22px', padding: '26px 28px 24px', boxShadow: '0 8px 18px rgba(90, 60, 30, 0.12)' }
const emblem = { display: 'block', transform: 'rotate(-5deg)' }
const tag = { display: 'inline-block', margin: '0 0 18px', padding: '4px 10px', border: '1.5px solid #B8892F', borderRadius: '99px', color: '#8A6A24', fontSize: '12px', fontWeight: '700' as const, letterSpacing: '1px' }
const small = { fontSize: '14px', color: '#6B645A', margin: '14px 0 0' }
const h1 = { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '34px', lineHeight: '1.1', fontWeight: '600' as const, color: '#1D1B16', margin: '2px 0 10px' }
const lead = { fontSize: '17px', lineHeight: '1.5', color: '#1D1B16', margin: '0 0 14px' }
const text = { fontSize: '15px', lineHeight: '1.6', color: '#524E47', margin: '0 0 8px' }
const ctaSection = { margin: '16px 0 4px' }
const button = {
  backgroundColor: '#2C6D50', color: '#FAF8F5', padding: '14px 26px', borderRadius: '99px',
  fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none', display: 'inline-block',
}
const coinBox = { backgroundColor: '#FBF6EC', borderRadius: '22px 6px 22px 6px', padding: '18px 20px', margin: '18px 0 0', border: '1.5px dashed #D9C7B0' }
const coinTitle = { fontFamily: "'Playfair Display', Georgia, serif", fontSize: '19px', fontWeight: '600' as const, color: '#1D1B16', margin: '0 0 4px' }
const coinText = { fontSize: '14.5px', lineHeight: '1.5', color: '#3D3A33', margin: '0 0 6px' }
const coinLinkLine = { fontSize: '14px', margin: 0 }
const link = { color: '#2C6D50', fontWeight: '600' as const, textDecoration: 'underline' }
const trio = { margin: '18px 0 0' }
const trioCol = { width: '33%', verticalAlign: 'top' as const, padding: '0 6px' }
const trioTitle = { fontSize: '14px', fontWeight: '600' as const, color: '#1D1B16', margin: '0 0 2px' }
const trioText = { fontSize: '13px', lineHeight: '1.45', color: '#6B645A', margin: 0 }
const ps = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '15.5px', lineHeight: '1.5', color: '#3D3A33', margin: '22px 0 6px' }
const sig = { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic' as const, fontSize: '18px', color: '#2C6D50', margin: '0 0 8px' }

export const template: TemplateEntry = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const g = launchGrade(d?.level)
    const name = typeof d?.firstName === 'string' && d.firstName.trim() ? formatFirstName(d.firstName.trim()) : null
    return name ? `${name}, vous commencez ${g.name}` : `Vous commencez ${g.name}`
  },
  displayName: 'Lancement de Les clés : annonce des fondateurs (une fois)',
  previewData: {
    firstName: 'Camille',
    level: 2,
    because: 'vos 2 gardes et votre profil complet',
    coinCity: 'Lyon',
    coinTarget: 6,
    coinDone: 0,
    region: 'auvergne_rhone_alpes',
    seasonWord: 'hiver',
  },
}
