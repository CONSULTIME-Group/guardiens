import * as React from 'npm:react@18.3.1'
import {
  Body, Column, Container, Heading, Html, Img, Preview, Row, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { ENVIE_LINE, ENVIE_TITLE, ENVIES, enviesUrl } from '../envies.ts'
import {
  JeremieSignature, relanceContainer, relanceMain,
  RELANCE_INK, RELANCE_PINE, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT,
} from './_relance-parts.tsx'

/**
 * Lot ENV1 (29/12/2026, maquette https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp) :
 * la lettre du troisième jour. Une question, quatre réponses au même niveau.
 * La réponse s'enregistre sur la page /envies, après une confirmation : ouvrir
 * un lien n'enregistre rien (les antivirus ouvrent les liens).
 */
interface Props {
  firstName?: string
  /** Jeton de réponse, créé à l'envoi par evaluate-journeys. */
  enviesToken?: string | null
}

const Email = ({ firstName, enviesToken }: Props) => {
  const name = (firstName || '').trim()
  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>Un coup de main, une sortie, un projet, une garde : dites-nous.</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <Text style={text}>{name ? `Bonjour ${name},` : 'Bonjour,'}</Text>
          <Text style={text}>
            Je suis Jérémie, j'ai créé Guardiens avec Elisa. On connaît surtout le site pour la garde de
            maisons. On l'a aussi imaginé pour se rendre service, sortir et monter des projets ensemble.
          </Text>
          <Text style={text}>Il est né en mai 2026 et il se construit avec vous.</Text>

          <Heading style={h1}>Qu'est-ce qui vous ferait envie&nbsp;?</Heading>
          <Section style={{ borderBottom: `1px solid ${RULE}`, margin: '0 0 18px' }}>
            {ENVIES.map((e) => (
              <Row key={e} style={{ borderTop: `1px solid ${RULE}` }}>
                <Column style={{ width: '108px', padding: '10px 0', verticalAlign: 'middle' }}>
                  <a href={enviesUrl(enviesToken, e)}>
                    <Img src={`https://guardiens.fr/email/art/envie-${e}.png`} width="108" height="88" alt="" style={{ display: 'block' }} />
                  </a>
                </Column>
                <Column style={{ padding: '10px 0 10px 16px', verticalAlign: 'middle' }}>
                  <a href={enviesUrl(enviesToken, e)} style={{ textDecoration: 'none' }}>
                    <span style={title}>{ENVIE_TITLE[e]}</span>
                    <span style={line}>{ENVIE_LINE[e]}</span>
                  </a>
                </Column>
              </Row>
            ))}
          </Section>

          <Text style={text}>Une autre idée, une remarque&nbsp;? Répondez à cet email, je lis tout.</Text>
          <JeremieSignature align="left" />

          <LegalFooter
            purpose="l'accompagnement à la prise en main de votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez cette lettre parce que vous venez de rejoindre Guardiens."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const name = typeof d?.firstName === 'string' ? d.firstName.trim() : ''
    return name ? `Qu'est-ce qui vous ferait envie, ${name} ?` : "Qu'est-ce qui vous ferait envie ?"
  },
  displayName: 'Propriétaire, J+3 : la lettre de Jérémie',
  previewData: { firstName: 'Camille', enviesToken: 'exemple' },
} satisfies TemplateEntry

const RULE = '#E5DED3'
const text = { fontSize: '17px', color: RELANCE_TEXT, lineHeight: '1.6', margin: '0 0 16px' }
const h1 = { fontFamily: RELANCE_SERIF, fontSize: '26px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.25', margin: '24px 0 14px' }
const title = { display: 'block', fontSize: '18px', fontWeight: 600, color: RELANCE_PINE, textDecoration: 'underline', lineHeight: '1.35' }
const line = { display: 'block', fontSize: '16px', color: RELANCE_SOFT, lineHeight: '1.4', marginTop: '3px' }
