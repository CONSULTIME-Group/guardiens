// Lot PER4 : l'email du mardi avec les groupes de sortie proches (maquette « L'email du mardi », version 18).
import * as React from 'npm:react@18.3.1'
import { Column, Heading, Img, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { emailImage, RELANCE_INK, RELANCE_SERIF } from './_relance-parts.tsx'
import { body, h1, link } from './_group-parts.tsx'
import { groupArt, weekGroupLine, type WeekGroup } from '../group-email-copy.ts'

interface Mission { id: string; slug?: string | null; title?: string; city?: string; missionType?: 'besoin' | 'offre' | null; distanceKm?: number | null; photoUrl?: string | null }
const SITE = 'https://guardiens.fr'

const Line = ({ image, title, line, href, action }: { image: string; title: string; line: string; href: string; action: string }) => (
  <Row style={{ margin: '0 0 22px' }}>
    <Column style={{ width: '100px', verticalAlign: 'top' }}><Img src={image} width="100" height="100" alt="" style={{ display: 'block', borderRadius: '14px' }} /></Column>
    <Column style={{ paddingLeft: '16px', verticalAlign: 'top' }}>
      <Text style={{ fontFamily: RELANCE_SERIF, fontSize: '21px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.25', margin: '0 0 4px' }}>{title}</Text>
      <Text style={{ ...body, fontSize: '16px', margin: '0 0 6px' }}>{line}</Text>
      <a href={href} style={link}>{action}</a>
    </Column>
  </Row>
)

export const NearbyWeek = ({ groups, missions, utm }: { groups: WeekGroup[]; missions: Mission[]; utm: (section: string) => string }) => (
  <>
    <Heading style={h1}>Près de chez vous cette semaine.</Heading>
    {groups.slice(0, 3).map((g, i) => (
      <Line key={`g${i}`} image={`${SITE}/email/art/sortie-${groupArt(g.activity)}.png`} title={g.title ?? 'Une sortie'} line={g.when ? `${g.when}. ${weekGroupLine(g)}` : weekGroupLine(g)}
        href={`${SITE}/sorties${g.slug ? `/${g.slug}` : ''}?${utm('groupe')}`} action={g.slug ? 'Je viens' : 'Ça me dit'} />
    ))}
    {missions.length > 0 ? <Section style={{ borderTop: '1px solid #E5DED3', margin: '0 0 22px' }} /> : null}
    {missions.slice(0, 2).map((m) => (
      <Line key={m.id} image={emailImage(m.photoUrl, 200, 200) ?? `${SITE}/email/art/sortie-jardiner.png`} title={m.title || 'Un coup de main'}
        line={[m.missionType === 'offre' ? 'Propose son aide' : 'Cherche un coup de main', m.city, typeof m.distanceKm === 'number' ? `à ${Math.max(1, Math.round(m.distanceKm))} km` : ''].filter(Boolean).join(', ')}
        href={`${SITE}/petites-missions/${m.slug || m.id}?${utm('mission')}`} action={m.missionType === 'offre' ? 'Voir son offre' : 'Je peux aider'} />
    ))}
  </>
)
