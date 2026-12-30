// Lot PER4 : briques des emails d'un groupe (maquettes, version 18). Images servies par le site, en PNG.
import * as React from 'npm:react@18.3.1'
import { Column, Heading, Img, Row, Section, Text } from 'npm:@react-email/components@0.0.22'
import { emailImage, RELANCE_INK, RELANCE_PINE, RELANCE_SANS, RELANCE_SERIF, RELANCE_SOFT, RELANCE_TEXT } from './_relance-parts.tsx'
import { capital, dayOf, groupArt, groupCopy, listOf, monthOf, namesOf, weekdayOf, type GroupMail } from '../group-email-copy.ts'

/** Espace insécable avant la ponctuation double et dans les guillemets. */
export const nb = (s: string): string => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')

const ART = 'https://guardiens.fr/email/art'

const Faces = ({ d }: { d: GroupMail }) => {
  const people = (d.people ?? []).slice(0, 4)
  if (people.length === 0) return null
  const captain = people.find((p) => p.captain)
  const names = people.map((p) => `${p.firstName || 'Un membre'}${p === captain ? ' (capitaine)' : ''}`)
  const label = captain ? listOf(d.going === false ? names : [...names, 'vous']) : `Vous, avec ${namesOf(d.people)}`
  return (
    <Row style={{ margin: '0 0 18px' }}>
      <Column style={{ width: `${people.length * 58 + 6}px`, verticalAlign: 'middle' }}>
        {people.map((p, i) => {
          const photo = emailImage(p.avatarUrl, 104, 104)
          return photo
            ? <img key={i} src={photo} width="52" height="52" alt="" style={{ display: 'inline-block', borderRadius: '50%', marginRight: '6px', verticalAlign: 'middle' }} />
            : <span key={i} style={initial}>{(p.firstName || 'M').charAt(0).toUpperCase()}</span>
        })}
      </Column>
      <Column style={{ verticalAlign: 'middle' }}><Text style={{ ...soft, margin: 0 }}>{label}</Text></Column>
    </Row>
  )
}

const When = ({ d }: { d: GroupMail }) => {
  const o = d.outing
  if (!o?.date) return null
  return (
    <Row style={{ margin: '0 0 18px' }}>
      <Column style={{ width: '148px', verticalAlign: 'middle' }}>
        <div style={{ width: '148px', height: '136px', backgroundImage: `url(${ART}/cercle.png)`, backgroundSize: '148px 136px', backgroundRepeat: 'no-repeat', textAlign: 'center' as const }}>
          <div style={{ paddingTop: '26px', fontFamily: RELANCE_SERIF, fontSize: '56px', fontWeight: 600, lineHeight: '54px', color: '#235741' }}>{dayOf(o.date)}</div>
          <div style={{ fontFamily: RELANCE_SERIF, fontStyle: 'italic' as const, fontSize: '20px', lineHeight: '24px', color: RELANCE_SOFT }}>{monthOf(o.date)}</div>
        </div>
      </Column>
      <Column style={{ verticalAlign: 'middle', paddingLeft: '16px' }}>
        <Text style={{ fontFamily: RELANCE_SERIF, fontSize: '22px', fontWeight: 600, color: RELANCE_INK, margin: 0, lineHeight: '1.25' }}>{capital(weekdayOf(o.date))}, {o.hour}</Text>
        <Text style={{ ...body, margin: '4px 0 0' }}>{o.place}</Text>
      </Column>
    </Row>
  )
}

const Days = ({ d }: { d: GroupMail }) => {
  const days = (d.days ?? []).slice(0, 4)
  if (days.length === 0) return null
  return (
    <Section style={{ borderBottom: `1px solid ${RULE}`, margin: '0 0 20px' }}>
      {days.map((x) => (
        <Row key={x.day} style={{ borderTop: `1px solid ${RULE}` }}>
          <Column style={{ padding: '11px 0', width: '58%', fontFamily: RELANCE_SERIF, fontSize: '20px', fontWeight: 600, color: RELANCE_INK }}>{capital(weekdayOf(x.day))} {dayOf(x.day)} {monthOf(x.day)}</Column>
          <Column style={{ padding: '11px 0', fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_SOFT }}>{namesOf(x.names.map((firstName) => ({ firstName })))}</Column>
        </Row>
      ))}
    </Section>
  )
}

export const GroupBody = ({ d }: { d: GroupMail }) => {
  const c = groupCopy(d)
  const painted = d.kind === undefined || d.kind === 'formed' || d.kind === 'alone' || d.kind === 'closing'
  return (
    <>
      <Heading style={h1}>{nb(c.heading)}</Heading>
      {painted ? <Img src={`${ART}/sortie-${groupArt(d.activity)}.png`} width="180" height="180" alt="" style={{ display: 'block', margin: '0 0 12px' }} /> : null}
      {d.kind === 'offer' ? <Img src={`${ART}/brassard.png`} width="124" height="60" alt="Le brassard de capitaine" style={{ display: 'block', margin: '0 0 18px' }} /> : null}
      {d.kind === 'dated' || d.kind === 'relay' ? <When d={d} /> : null}
      {d.kind === undefined || d.kind === 'formed' || d.kind === 'dated' ? <Faces d={d} /> : null}
      {c.quote ? <Text style={quote}>{nb(`« ${c.quote} »`)}</Text> : null}
      {c.lines.map((line) => <Text key={line} style={body}>{nb(line)}</Text>)}
      {d.kind === 'no_day' || d.kind === 'remind' ? <Days d={d} /> : null}
      <Section style={{ margin: '4px 0 6px' }}><a href={c.cta.href} style={button}>{c.cta.label}</a></Section>
      {c.more.length > 0 ? <Text style={{ margin: '0 0 14px', lineHeight: '2.4' }}>{c.more.map((m, i) => <React.Fragment key={m.label}>{i > 0 ? <span>&nbsp;&nbsp;&nbsp;&nbsp;</span> : null}<a href={m.href} style={link}>{m.label}</a></React.Fragment>)}</Text> : null}
      {c.note ? <Text style={{ ...soft, margin: '8px 0 0' }}>{nb(c.note)}</Text> : null}
    </>
  )
}

const RULE = '#E5DED3'
export const h1 = { fontFamily: RELANCE_SERIF, fontSize: '30px', fontWeight: 600, color: RELANCE_INK, lineHeight: '1.15', margin: '0 0 18px' }
export const body = { fontFamily: RELANCE_SANS, fontSize: '18px', color: RELANCE_TEXT, lineHeight: '1.5', margin: '0 0 16px' }
export const soft = { fontFamily: RELANCE_SANS, fontSize: '16px', color: RELANCE_SOFT, lineHeight: '1.5' }
export const link = { fontFamily: RELANCE_SANS, fontSize: '17px', fontWeight: 500, color: RELANCE_PINE, textDecoration: 'underline' }
const quote = { ...body, fontStyle: 'italic' as const, borderLeft: '3px solid #B4653A', paddingLeft: '14px' }
const initial = { display: 'inline-block', width: '52px', height: '52px', lineHeight: '52px', borderRadius: '50%', marginRight: '6px', verticalAlign: 'middle', backgroundColor: '#EFE5D7', color: '#7A5233', fontFamily: RELANCE_SERIF, fontSize: '21px', fontWeight: 600, textAlign: 'center' as const }
const button = { display: 'inline-block', backgroundColor: RELANCE_PINE, backgroundImage: 'url(https://guardiens.fr/email/pinceau.jpg)', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '100% 100%', color: '#FFFFFF', fontFamily: RELANCE_SERIF, fontWeight: 600, fontSize: '20px', textDecoration: 'none', padding: '19px 40px 17px', borderRadius: '12px' }
