/**
 * Lot PER4 (30/12/2026, maquettes https://claude.ai/artifact/RTWq8PfcRAumzvxupD4jHp, version 18) :
 * les phrases des emails d'un groupe. La base donne les faits (perron_mail, migration 0298), ce module
 * écrit. Module pur, lu par les gabarits et par les tests du site.
 */
export type GroupKind = 'formed' | 'no_day' | 'offer' | 'dated' | 'relay' | 'alone' | 'hidden' | 'remind' | 'messages' | 'closing'
export interface GroupPerson { firstName?: string; avatarUrl?: string; captain?: boolean }
export interface GroupMail {
  kind?: GroupKind
  firstName?: string
  link?: string
  activity?: string
  title?: string
  month?: string
  place?: string
  headline?: string
  people?: GroupPerson[]
  outing?: { when?: string; day?: number; date?: string; hour?: string; place?: string; city?: string; left?: number }
  days?: Array<{ day: string; names: string[] }>
  voted?: boolean
  going?: boolean
  why?: string
  excerpt?: string
  count?: number
  authors?: string[]
  closes?: string
  canPostpone?: boolean
  /** Jeton de désinscription du destinataire, posé par l'envoi. */
  unsubscribeAllUrl?: string
}
export interface GroupCopy {
  subject: string
  preview: string
  heading: string
  lines: string[]
  quote?: string
  cta: { label: string; href: string }
  more: Array<{ label: string; href: string }>
  note?: string
}

/** Ce que l'on fait, à l'infinitif. Mêmes activités que src/lib/perrons.ts (vérifié par src/__tests__/per4/). */
export const GROUP_VERBS: Readonly<Record<string, string>> = {
  belote: 'jouer à la belote', tarot: 'jouer au tarot', echecs: 'jouer aux échecs', jeux_societe: 'jouer à des jeux de société', petanque: 'jouer à la pétanque',
  randonnee: 'partir en randonnée', marche: 'marcher à plusieurs', course: 'courir à plusieurs', velo: 'rouler à vélo', football: 'jouer au football', rugby: 'jouer au rugby',
  basket: 'jouer au basket', tennis: 'jouer au tennis', badminton: 'jouer au badminton', tennis_table: 'jouer au tennis de table', natation: 'nager à plusieurs', yoga: 'faire du yoga',
  balade_chiens: 'promener les chiens ensemble', jardinage: 'jardiner à plusieurs', repas_partage: 'partager un repas', cuisine: 'cuisiner à plusieurs',
  bricolage: 'bricoler à plusieurs', couture: 'coudre à plusieurs', visite: 'visiter à plusieurs', cinema: 'aller au cinéma à plusieurs', lecture: 'parler de ses lectures',
}
const FAMILIES: Readonly<Record<string, readonly string[]>> = {
  marcher: ['randonnee', 'marche', 'balade_chiens'],
  glisser: ['velo', 'course', 'natation', 'badminton', 'tennis', 'tennis_table', 'football', 'basket', 'rugby'],
  cuisiner: ['repas_partage', 'cuisine'],
  jouer: ['belote', 'tarot', 'jeux_societe', 'echecs', 'petanque'],
  jardiner: ['jardinage'], fabriquer: ['bricolage', 'couture'], lire: ['lecture', 'cinema', 'visite'], souffler: ['yoga'],
}
/** L'aquarelle de la famille : public/email/art/sortie-{famille}.png. */
export const groupArt = (activity?: string): string => Object.keys(FAMILIES).find((f) => FAMILIES[f].includes(activity ?? '')) ?? 'autre'

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const WEEK = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const NUMBERS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix']
const SITE = 'https://guardiens.fr'

export const monthOf = (value?: string): string => MONTHS[Number((value ?? '').slice(5, 7)) - 1] ?? ''
export const weekdayOf = (day: string): string => WEEK[new Date(`${day.slice(0, 10)}T00:00:00Z`).getUTCDay()] ?? ''
export const dayOf = (day: string): string => { const n = Number(day.slice(8, 10)); return n === 1 ? '1er' : String(n) }
/** « samedi 20 février ». */
export const longDay = (day?: string): string => (day ? `${weekdayOf(day)} ${dayOf(day)} ${monthOf(day)}` : '')
export const capital = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s)
export const listOf = (names: string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`)
const elide = (month: string): string => (/^[aeiouéâ]/.test(month) ? `d’${month}` : `de ${month}`)
const nextMonth = (value?: string): string => { const i = Number((value ?? '').slice(5, 7)); return i ? MONTHS[i % 12] : 'le mois suivant' }
const numberOf = (n: number): string => NUMBERS[n] ?? String(n)

/** Adresse d'arrêt des seuls rappels de groupes, construite sur le jeton du destinataire. */
export function groupStopUrl(unsubscribeAllUrl?: string): string {
  const token = /[?&]token=([A-Za-z0-9]+)/.exec(unsubscribeAllUrl ?? '')?.[1]
  return token ? `${SITE}/sorties/alertes?groupes=1&token=${token}` : `${SITE}/sorties`
}
export const mapsLink = (o: GroupMail['outing']): string => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([o?.place, o?.city].filter(Boolean).join(', '))}`

/** « Nadia », « Nadia et Loïc », « Nadia, Loïc et 3 autres ». */
export function namesOf(people: GroupPerson[] = []): string {
  const names = people.map((p) => p.firstName || 'un membre')
  return names.length <= 3 ? listOf(names) : `${names.slice(0, 2).join(', ')} et ${names.length - 2} autres`
}

export function groupCopy(d: GroupMail): GroupCopy {
  const link = d.link || `${SITE}/sorties`
  const month = monthOf(d.month)
  const idea = d.title || 'Votre sortie'
  const verb = GROUP_VERBS[d.activity ?? '']
  const me = (d.firstName ?? '').trim()
  const o = d.outing ?? {}
  const other = d.people?.[0]?.firstName || 'Un membre'
  const go = (label: string) => ({ label, href: link })
  switch (d.kind) {
    case 'no_day':
      return {
        subject: 'Un de ces jours vous irait ?', preview: `${idea} : vos jours ne se croisent pas encore.`, heading: 'Un de ces jours vous irait ?',
        lines: ['Vos jours ne se croisent pas encore. Voici ceux des autres.'], cta: go('Ajouter un jour'), more: [go('Voir la conversation')],
        note: 'Dès qu’un jour vous est commun, la sortie peut se fixer.',
      }
    case 'offer':
      return {
        subject: d.voted ? `${me ? `${me}, votre` : 'Votre'} groupe vous choisit` : 'Vous prenez le brassard ?',
        preview: 'Il reste l’heure et le lieu à donner.', heading: d.voted ? 'Votre groupe vous choisit. Vous prenez le brassard ?' : 'Vous êtes d’accord sur le jour. Vous prenez le brassard ?',
        lines: ['Le capitaine donne l’heure et le lieu du départ, et veille à l’ambiance.', 'La sortie sera publiée à votre nom : votre prénom et votre badge d’identité y sont visibles de tous.'],
        cta: go('Fixer l’heure et le lieu'), more: [go('Passer mon tour')],
        note: 'Vous êtes la seule personne prévenue. Sans réponse d’ici demain, le brassard va à qui le prend.',
      }
    case 'dated': {
      const day = longDay(o.date)
      return {
        subject: `C’est fixé : ${day}, ${o.hour ?? ''}`, preview: o.place ?? '', heading: `C’est fixé : ${day}.`,
        lines: [d.going === false
          ? `Ce jour ne figurait pas dans les vôtres. ${(o.left ?? 0) > 0 ? `Il reste ${(o.left ?? 0) === 1 ? 'une place' : `${numberOf(o.left ?? 0).replace(/^un$/, 'une')} places`}, si votre programme change.` : 'La conversation vous reste ouverte.'}`
          : 'Vous aviez dit être libre ce jour-là : votre place est prise.'],
        cta: go('Voir le rendez-vous'), more: d.going === false ? [] : [{ label: 'Y aller', href: mapsLink(o) }, go('Ça ne me convient pas')],
        note: d.going === false ? undefined : 'Un empêchement ? Libérez votre place en un geste, sans donner de raison.',
      }
    }
    case 'relay':
      return {
        subject: d.headline || 'La sortie tient', preview: `${capital(longDay(o.date))}, ${o.hour ?? ''}`, heading: `${d.headline || 'La sortie tient'}.`,
        lines: ['Même jour, même lieu. Le brassard est libre : qui veille sur le groupe ?'], cta: go('Prendre le brassard'), more: [go('Ça ne me convient plus')],
        note: 'La sortie a lieu dans tous les cas.',
      }
    case 'alone': {
      const left = (d.people ?? []).length > 0
      return {
        subject: d.headline || 'La sortie est annulée', preview: left ? 'Le groupe choisit un autre jour.' : 'Votre idée reste visible.', heading: `${d.headline || 'La sortie est annulée'}.`,
        lines: [left ? 'Le groupe reste ouvert. Dites quels autres jours vous vont.' : 'Votre idée reste visible. Un email vous prévient dès que quelqu’un répond.'],
        cta: go(left ? 'Donner mes jours' : 'Voir mon idée'), more: [],
      }
    }
    case 'hidden':
      return {
        subject: 'Un de vos messages est masqué', preview: 'L’équipe le relit.', heading: 'Un de vos messages est masqué.',
        lines: [`Deux membres du groupe l’ont signalé : ${d.why || 'un contenu qui pose question'}. L’équipe le relit, et il reste masqué en attendant.`], quote: d.excerpt,
        cta: go('Voir la conversation'), more: [], note: 'Vous contestez ce signalement ? Répondez à cet email, une personne de l’équipe réexamine votre message.',
      }
    case 'remind': {
      const names = [...new Set((d.days ?? []).flatMap((x) => x.names))]
      const given = names.length > 0 ? `${namesOf(names.map((firstName) => ({ firstName })))} ${names.length > 1 ? 'ont donné les leurs' : 'a donné les siens'}.` : ''
      return {
        subject: `Il manque vos jours${me ? `, ${me}` : ''}`, preview: given || idea,
        heading: `Il manque vos jours${me ? `, ${me}` : ''}.`,
        lines: [given ? `${given} ${idea}.` : `${idea}. Dites quels jours vous vont, et le groupe avance.`],
        cta: go('Donner mes jours'), more: [go('Finalement, pas ce mois-ci')],
        note: names.length > 1 ? 'Sans réponse d’ici demain, le groupe avance avec les jours déjà donnés.' : undefined,
      }
    }
    case 'messages': {
      const n = Math.max(1, d.count ?? 1)
      const authors = namesOf((d.authors ?? []).map((firstName) => ({ firstName }))) || 'Votre groupe'
      return {
        subject: n === 1 ? 'Un message dans votre groupe' : `${capital(numberOf(n))} messages dans votre groupe`, preview: idea,
        heading: `${authors} ${(d.authors ?? []).length > 1 ? 'vous ont' : 'vous a'} écrit.`,
        lines: [`${n === 1 ? 'Un message vous attend' : `${capital(numberOf(n))} messages vous attendent`}. ${d.outing?.date ? `Votre groupe se retrouve le ${longDay(o.date)}.` : `${idea}.`}`],
        cta: go('Lire et répondre'), more: [], note: 'Un résumé par jour au plus, et seulement s’il y a du nouveau.',
      }
    }
    case 'closing': {
      const next = nextMonth(d.month)
      const end = longDay(d.closes)
      return d.canPostpone === false
        ? { subject: `Votre groupe se ferme ${end}`, preview: idea, heading: `Votre groupe se ferme ${end}.`, lines: [`${idea}. Il reste quelques jours pour choisir une date.`], cta: go('Choisir un jour'), more: [] }
        : {
          subject: `On garde l’idée pour ${next} ?`, preview: `Votre groupe se ferme ${end}`, heading: `On garde l’idée pour ${next} ?`,
          lines: [`${idea}. Le jour reste à choisir, et le mois ${elide(month)} se termine.`], cta: go(`Garder l’idée pour ${next}`), more: [go(`Choisir un jour en ${month}`)],
          note: `Une seule personne suffit pour garder l’idée. Sans réponse, le groupe se ferme ${end} au soir.`,
        }
    }
    default:
      return {
        subject: verb ? `${other} aussi veut ${verb} en ${month}` : `${other} a la même envie que vous`, preview: 'Il reste à choisir le jour.',
        heading: verb ? `${other} aussi veut ${verb} en ${month}.` : `${other} a la même envie que vous.`,
        lines: [`${me ? `${me}, votre` : 'Votre'} groupe est formé ${d.place ?? ''}. Dites quels jours vous vont : la sortie se fera un jour commun.`.replace(/ \./, '.')],
        cta: go('Donner mes jours'), more: [], note: 'D’autres personnes du coin peuvent encore vous rejoindre.',
      }
  }
}

/* ── L'email du mardi, quand un groupe est proche ─────────────────────── */
export interface WeekGroup { activity?: string; title?: string; month?: string; people?: number; left?: number; when?: string; slug?: string; place?: string }
export const weekGroupLine = (g: WeekGroup): string => {
  const people = g.people ?? 0
  const left = g.left ?? 0
  return `${people === 1 ? 'Une personne' : `${capital(numberOf(people))} personnes`}, ${left === 1 ? 'une place' : `${numberOf(left)} places`} à prendre.`
}
export const weekSummary = (groups: number, missions: number): string => listOf([
  groups > 0 ? (groups === 1 ? 'une sortie' : `${numberOf(groups)} sorties`) : '', missions > 0 ? (missions === 1 ? 'un coup de main' : `${numberOf(missions)} coups de main`) : '',
].filter(Boolean))
