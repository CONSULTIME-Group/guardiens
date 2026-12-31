import * as React from 'npm:react@18.3.1'
import { Body, Container, Heading, Html, Img, Link, Preview, Section, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import {
  VOEUX_ASK, VOEUX_CTA, VOEUX_CTA_URL, VOEUX_EXCHANGE, VOEUX_EXCHANGE_LINK, VOEUX_FILM_INTRO, VOEUX_FILM_LINK, VOEUX_FILM_URL,
  VOEUX_NEWS, VOEUX_NEWS_TITLE, VOEUX_PREVIEW, VOEUX_SURVEY_URL, VOEUX_THANKS, VOEUX_TITLE, VOEUX_WHY, VOEUX_WISH, voeuxHello, voeuxSubject,
} from '../voeux-2027-copy.ts'
import {
  BrushTitle, FoundersSignature, PaintedButton, RELANCE_INK, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot VOEUX1 (31/12/2026) : vœux 2027 à tous les membres, avec le film.
interface Props { firstName?: string }

const letter = { ...relanceText, textAlign: 'left' as const, lineHeight: '1.6', margin: '0 0 16px' }

const Voeux2027Email = ({ firstName }: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{VOEUX_PREVIEW}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <Text style={relanceEyebrow}>Meilleurs vœux</Text>
        <Heading style={relanceH1}>{VOEUX_TITLE}</Heading>
        <Text style={letter}>{voeuxHello(firstName)}</Text>
        <Text style={letter}>{VOEUX_WISH}</Text>
        <Text style={letter}>{VOEUX_FILM_INTRO}</Text>
        <Section style={{ margin: '4px 0 20px', textAlign: 'center' as const }}>
          <Link href={VOEUX_FILM_URL} style={{ textDecoration: 'none' }}>
            <Img
              src="https://guardiens.fr/email/voeux-2027-film.jpg"
              width="516"
              alt="Le film : un petit chien blanc au bout d'une grande tablée, dans la rue d'un village, le soir"
              style={{ display: 'block', width: '100%', maxWidth: '516px', height: 'auto', border: 0, borderRadius: '16px' }}
            />
          </Link>
          <Text style={{ ...relanceSmall, margin: '10px 0 0' }}><Link href={VOEUX_FILM_URL} style={relanceLink}>{VOEUX_FILM_LINK}</Link></Text>
        </Section>
        <Text style={letter}>{VOEUX_WHY}</Text>
        <Section style={{ margin: '24px 0 18px' }}>
          <BrushTitle>{VOEUX_NEWS_TITLE}</BrushTitle>
          {VOEUX_NEWS.map((n) => (
            <Section key={n.title} style={{ borderTop: '1px solid #EDE7DE', padding: '12px 0' }}>
              <Text style={{ fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.3' }}>{n.title}</Text>
              <Text style={{ fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_SOFT, margin: '2px 0 0', lineHeight: '1.45' }}>{n.line}</Text>
            </Section>
          ))}
        </Section>
        <Text style={{ ...relanceText, fontFamily: RELANCE_SERIF, fontSize: '21px', color: RELANCE_INK, lineHeight: '1.35' }}>{VOEUX_ASK}</Text>
        <PaintedButton href={VOEUX_CTA_URL}>{VOEUX_CTA}</PaintedButton>
        <Hr style={relanceRule} />
        <Text style={relanceSmall}>{VOEUX_EXCHANGE}{' '}<Link href={VOEUX_SURVEY_URL} style={relanceLink}>{VOEUX_EXCHANGE_LINK}</Link>.</Text>
        <Text style={relanceSmall}>{VOEUX_THANKS}</Text>
        <FoundersSignature />
        <LegalFooter
          purpose="la vie de la communauté Guardiens"
          basis="6.1.f"
          signoff={false}
          extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
        />
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Voeux2027Email,
  subject: (d: Record<string, any>) => voeuxSubject(d ?? {}),
  displayName: 'Vœux 2027 aux membres, avec le film',
  previewData: { firstName: 'Camille' },
} satisfies TemplateEntry
