import * as React from 'npm:react@18.3.1'
import { Body, Column, Container, Heading, Hr, Html, Img, Link, Preview, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { LegalFooter } from './_legal-footer.tsx'
import { BrandedHead } from './_branded-head.tsx'

const IMG = 'https://guardiens.fr/email'
const SERIF = "'Playfair Display', Georgia, serif"
const SANS = "'Outfit', Arial, sans-serif"
const INK = '#1D1B16', TEXT = '#453F38', SOFT = '#5C554B', PINE = '#2C6D50', RULE = '#E5DED3', CREAM = '#FAF8F5'

/**
 * Lot ACC4 (31/12/2026, maquette avant/après acceptée par Jérémie) : l'email d'activation.
 * Une seule action, en haut. Garde, sortie, coup de main et projet au même niveau, comme l'accueil.
 * Images servies par le site (public/email), PNG et JPG lisibles par Outlook.
 */
const LIFE = [
  { art: 'garde', title: 'Garder une maison, ou confier la sienne', line: "Les animaux restent chez eux, quelqu'un découvre une région." },
  { art: 'sortie', title: 'Sortir et se retrouver', line: 'Une rando, un repas, une partie de cartes.' },
  { art: 'coup', title: 'Se rendre service', line: 'Un potager, un trajet, des courses.' },
  { art: 'projet', title: 'Vivre une aventure', line: 'Un chantier à plusieurs, un refuge à aider.' },
]

export const SignupEmail = ({ siteName, recipient, confirmationUrl }: { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string }) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>Un clic pour activer votre compte, et on fait connaissance.</Preview>
    <Body style={{ backgroundColor: CREAM, fontFamily: SANS, margin: 0, padding: '16px 0' }}>
      <Container style={{ padding: '20px 22px 24px', maxWidth: '560px', margin: '0 auto', backgroundColor: CREAM }}>
        <Heading as="h2" style={{ fontSize: '28px', fontWeight: 'bold', fontFamily: SERIF, color: '#1a1a1a', margin: '0 0 22px', textAlign: 'center' }}><span style={{ color: '#3d7a5f' }}>g</span>uardiens</Heading>
        <Heading style={{ fontFamily: SERIF, fontSize: '29px', fontWeight: 600, color: INK, lineHeight: '1.18', textAlign: 'center', margin: '0 0 14px' }}>Bienvenue parmi nous</Heading>
        <Text style={{ fontSize: '17px', color: TEXT, lineHeight: '1.55', textAlign: 'center', margin: '0 0 20px' }}>
          Activez votre compte, dites-nous ce que vous aimez, et on vous propose ce qui vous ressemble.
        </Text>
        <Section style={{ textAlign: 'center', margin: '0 0 8px' }}>
          <a href={confirmationUrl} style={{ display: 'inline-block', backgroundColor: PINE, backgroundImage: `url(${IMG}/pinceau.jpg)`, backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat', color: '#fff', fontFamily: SERIF, fontSize: '20px', fontWeight: 600, textDecoration: 'none', padding: '20px 44px', lineHeight: '26px' }}>Activer mon compte</a>
        </Section>
        <Text style={{ fontSize: '15px', color: SOFT, textAlign: 'center', margin: '0 0 26px', lineHeight: '1.5' }}>Ce lien est valable 24 heures.</Text>
        <Heading as="h2" style={{ fontFamily: SERIF, fontSize: '23px', fontWeight: 600, color: INK, lineHeight: '1.25', textAlign: 'center', margin: '0 0 12px' }}>La technologie, pour se rencontrer</Heading>
        <Section style={{ borderBottom: `1px solid ${RULE}`, margin: '0 0 22px' }}>
          {LIFE.map((e) => (
            <Row key={e.art} style={{ borderTop: `1px solid ${RULE}` }}>
              <Column style={{ width: '108px', padding: '10px 0', verticalAlign: 'middle' }}><Img src={`${IMG}/art/envie-${e.art}.png`} width="108" height="88" alt="" style={{ display: 'block' }} /></Column>
              <Column style={{ padding: '10px 0 10px 16px', verticalAlign: 'middle' }}>
                <span style={{ display: 'block', fontSize: '18px', fontWeight: 600, color: INK, lineHeight: '1.3' }}>{e.title}</span>
                <span style={{ display: 'block', fontSize: '16px', color: SOFT, lineHeight: '1.4', marginTop: '3px' }}>{e.line}</span>
              </Column>
            </Row>
          ))}
        </Section>
        <Section style={{ textAlign: 'center', margin: '0 0 22px' }}>
          <Row style={{ width: 'auto', margin: '0 auto' }}>
            <Column style={{ width: '50px' }}><Img src={`${IMG}/elisa.jpg`} width="50" height="50" alt="Elisa" style={{ borderRadius: '50%', display: 'block', border: '2px solid #FFFFFF' }} /></Column>
            <Column style={{ width: '40px' }}><Img src={`${IMG}/jeremie.jpg`} width="50" height="50" alt="Jérémie" style={{ borderRadius: '50%', display: 'block', border: '2px solid #FFFFFF', marginLeft: '-12px' }} /></Column>
            <Column style={{ paddingLeft: '12px', verticalAlign: 'middle', textAlign: 'left' }}>
              <Text style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: '20px', color: INK, margin: 0, lineHeight: '1.2' }}>Elisa et Jérémie</Text>
              <Text style={{ fontSize: '14px', color: SOFT, margin: '1px 0 0', lineHeight: '1.3' }}>Fondateurs de {siteName}</Text>
            </Column>
          </Row>
        </Section>
        <Hr style={{ borderColor: RULE, margin: '0 0 14px' }} />
        <Text style={{ fontSize: '14px', color: SOFT, lineHeight: '1.5', margin: '0 0 8px' }}>Le bouton ne répond pas ? Copiez ce lien dans votre navigateur :<br /><Link href={confirmationUrl} style={{ color: PINE, textDecoration: 'underline', wordBreak: 'break-all', fontSize: '13px' }}>{confirmationUrl}</Link></Text>
        <Text style={{ fontSize: '14px', color: SOFT, lineHeight: '1.5', margin: 0 }}>Email envoyé à {recipient}. Vous n'avez pas créé de compte ? Ignorez-le, rien ne sera activé.</Text>
        <LegalFooter />
      </Container>
    </Body>
  </Html>
)

export default SignupEmail
