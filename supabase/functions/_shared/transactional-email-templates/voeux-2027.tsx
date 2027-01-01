import * as React from 'npm:react@18.3.1'
import { Body, Column, Container, Heading, Html, Img, Link, Preview, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import {
  VOEUX_CTA, VOEUX_CTA_URL, VOEUX_DEMANDE_ENQUETE, VOEUX_DEMANDE_TRUSTPILOT, VOEUX_FILM_BUTTON, VOEUX_FILM_LINK, VOEUX_FILM_URL, VOEUX_LETTER,
  VOEUX_PREVIEW, VOEUX_SCENES, VOEUX_THANKS, VOEUX_TITLE, VOEUX_TRIO, voeuxHello, voeuxSubject,
} from '../voeux-2027-copy.ts'
import {
  BrushTitle, FoundersSignature, PaintedButton, RELANCE_INK, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT,
  relanceContainer, relanceH1, relanceLink, relanceMain, relanceSmall, relanceText,
} from './_relance-parts.tsx'

// Lot VOEUX1 (31/12/2026) : vœux 2027 à tous les membres, avec le film.
interface Props { firstName?: string; trustpilot?: boolean }

export const letter = { ...relanceText, textAlign: 'left' as const, lineHeight: '1.6', margin: '0 0 16px' }

/** Le film, puis les trois scènes : partagés avec voeux-2027-avis (lot VOEUX2). */
export const VoeuxFilm = ({ button }: { button?: boolean }) => (
  <Section style={{ margin: '4px 0 20px', textAlign: 'center' as const }}>
    <Link href={VOEUX_FILM_URL} style={{ textDecoration: 'none' }}>
      <Img
        src="https://guardiens.fr/email/voeux-2027-film.jpg"
        width="516"
        alt="Le film : un petit chien blanc au bout d'une grande tablée, dans la rue d'un village, le soir"
        style={{ display: 'block', width: '100%', maxWidth: '516px', height: 'auto', border: 0, borderRadius: '16px' }}
      />
    </Link>
    {button === true
      ? <div style={{ paddingTop: '18px' }}><PaintedButton href={VOEUX_FILM_URL}>{VOEUX_FILM_BUTTON}</PaintedButton></div>
      : <Text style={{ ...relanceSmall, margin: '10px 0 0' }}><Link href={VOEUX_FILM_URL} style={relanceLink}>{VOEUX_FILM_LINK}</Link></Text>}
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

/** Trois images côte à côte, sans lien : elles illustrent la lettre. */
const Trio = () => (
  <Section style={{ margin: '24px 0 16px' }}>
    <Row>
      {VOEUX_TRIO.map((t, i) => (
        <Column key={t.img} style={{ width: '33.33%', verticalAlign: 'top', paddingLeft: ['0', '4px', '8px'][i], paddingRight: ['8px', '4px', '0'][i] }}>
          <Img src={`https://guardiens.fr/email/${t.img}`} width="168" alt={t.alt} style={{ display: 'block', width: '100%', height: 'auto', border: 0, borderRadius: '14px' }} />
          <Text style={{ fontFamily: RELANCE_SERIF, fontSize: '15px', fontWeight: 600, color: RELANCE_INK, margin: '9px 0 0', lineHeight: '1.3', textAlign: 'center' as const }}>{t.line}</Text>
        </Column>
      ))}
    </Row>
  </Section>
)

/** La seule demande de l'email, posée comme un post-scriptum après la signature. */
const Demande = ({ d }: { d: { title: string; text: string; link: string; url: string } }) => (
  <Section style={{ backgroundColor: '#E6EFE9', borderRadius: '20px', padding: '22px 22px 24px', margin: '30px 0 0', textAlign: 'center' as const }}>
    <Text style={{ fontFamily: RELANCE_SERIF, fontSize: '22px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.3', margin: '0 0 8px' }}>{d.title}</Text>
    <Text style={{ ...relanceText, margin: '0 0 18px' }}>{d.text}</Text>
    <Link href={d.url} style={{ display: 'inline-block', border: '1.5px solid #2C6D50', borderRadius: '12px', padding: '12px 24px', color: '#235741', fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 600, textDecoration: 'none' }}>{d.link}</Link>
  </Section>
)

export const Voeux2027Email = ({ firstName, trustpilot }: Props) => (
  <Html lang="fr" dir="ltr">
    <BrandedHead />
    <Preview>{VOEUX_PREVIEW}</Preview>
    <Body style={relanceMain}>
      <Container style={relanceContainer} className="em-container">
        <BrandHeader />
        <Heading style={relanceH1}>{VOEUX_TITLE}</Heading>
        <VoeuxFilm button />
        <Text style={letter}>{voeuxHello(firstName)}</Text>
        {VOEUX_LETTER.map((p) => <Text key={p} style={letter}>{p}</Text>)}
        <Trio />
        <Text style={{ ...relanceText, margin: '0 0 26px' }}><Link href={VOEUX_CTA_URL} style={relanceLink}>{VOEUX_CTA}</Link></Text>
        <Text style={relanceText}>{VOEUX_THANKS}</Text>
        <FoundersSignature />
        <Demande d={trustpilot === true ? VOEUX_DEMANDE_TRUSTPILOT : VOEUX_DEMANDE_ENQUETE} />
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
