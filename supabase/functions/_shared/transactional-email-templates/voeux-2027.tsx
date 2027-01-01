import * as React from 'npm:react@18.3.1'
import { Body, Column, Container, Heading, Html, Img, Link, Preview, Row, Section, Text, Hr } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import {
  VOEUX_ASK, VOEUX_CTA, VOEUX_CTA_URL, VOEUX_EXCHANGE, VOEUX_EXCHANGE_LINK, VOEUX_FILM_LINK, VOEUX_FILM_URL, VOEUX_LETTER,
  VOEUX_PREVIEW, VOEUX_SCENES, VOEUX_SCENES_TITLE, VOEUX_SURVEY_URL, VOEUX_THANKS, VOEUX_TITLE,
  VOEUX_TRUSTPILOT, VOEUX_TRUSTPILOT_LINK, VOEUX_TRUSTPILOT_TITLE, voeuxHello, voeuxSubject,
} from '../voeux-2027-copy.ts'
import { VOEUX_AVIS_URL } from '../voeux-2027-avis-copy.ts'
import {
  BrushTitle, FoundersSignature, PaintedButton, RELANCE_INK, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot VOEUX1 (31/12/2026) : vœux 2027 à tous les membres, avec le film.
interface Props { firstName?: string; trustpilot?: boolean }

export const letter = { ...relanceText, textAlign: 'left' as const, lineHeight: '1.6', margin: '0 0 16px' }

/** Le film, puis les trois scènes : partagés avec voeux-2027-avis (lot VOEUX2). */
export const VoeuxFilm = () => (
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
)

export const VoeuxScenes = ({ title }: { title: string }) => (
  <Section style={{ margin: '26px 0 10px' }}>
    <BrushTitle>{title}</BrushTitle>
    {VOEUX_SCENES.map((s) => (
      <Row key={s.img} style={{ margin: '0 0 22px' }}>
        <Column className="em-stack" style={{ width: '46%', verticalAlign: 'middle', paddingRight: '18px' }}>
          <Link href={s.url} style={{ textDecoration: 'none' }}>
            <Img src={`https://guardiens.fr/email/${s.img}`} width="230" alt={s.alt} style={{ display: 'block', width: '100%', height: 'auto', border: 0, borderRadius: '14px' }} />
          </Link>
        </Column>
        <Column className="em-stack" style={{ width: '54%', verticalAlign: 'middle' }}>
          <Text style={{ fontFamily: RELANCE_SERIF, fontSize: '20px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.25' }}>{s.title}</Text>
          <Text style={{ fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_SOFT, margin: '4px 0 6px', lineHeight: '1.5' }}>{s.line}</Text>
          <Link href={s.url} style={{ ...relanceLink, fontFamily: RELANCE_SANS, fontSize: '16px' }}>{s.link}</Link>
        </Column>
      </Row>
    ))}
  </Section>
)

export const Voeux2027Email = ({ firstName, trustpilot }: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{VOEUX_PREVIEW}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <Text style={relanceEyebrow}>Meilleurs vœux</Text>
        <Heading style={relanceH1}>{VOEUX_TITLE}</Heading>
        <VoeuxFilm />
        <Text style={letter}>{voeuxHello(firstName)}</Text>
        {VOEUX_LETTER.map((p) => <Text key={p} style={letter}>{p}</Text>)}
        <VoeuxScenes title={VOEUX_SCENES_TITLE} />
        <Text style={{ ...relanceText, fontFamily: RELANCE_SERIF, fontSize: '21px', color: RELANCE_INK, lineHeight: '1.35' }}>{VOEUX_ASK}</Text>
        <PaintedButton href={VOEUX_CTA_URL}>{VOEUX_CTA}</PaintedButton>
        {trustpilot === true && (
          <Section>
            <Text style={{ ...relanceText, fontFamily: RELANCE_SERIF, fontSize: '21px', color: RELANCE_INK, lineHeight: '1.35', margin: '30px 0 6px' }}>{VOEUX_TRUSTPILOT_TITLE}</Text>
            <Text style={{ ...relanceText, margin: '0 0 6px' }}>{VOEUX_TRUSTPILOT}</Text>
            <Text style={{ ...relanceText, margin: '0 0 20px' }}><Link href={VOEUX_AVIS_URL} style={relanceLink}>{VOEUX_TRUSTPILOT_LINK}</Link></Text>
          </Section>
        )}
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
