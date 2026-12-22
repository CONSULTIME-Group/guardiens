import * as React from 'npm:react@19.3.1'
import {
  Body, Container, Heading, Html, Preview, Text, Hr,
} from 'npm:@react-email/components@0.0.22'
import { BrandedHead } from './_branded-head.tsx'
import { BrandHeader } from './_brand-header.tsx'
import { LegalFooter } from './_legal-footer.tsx'
import type { TemplateEntry } from './registry.ts'
import { j3Preheader } from '../owner-sequence-rules.ts'
import { nearbyOthersLine } from '../rel2-copy.ts'
import {
  EmailArt, FoundersSignature, NearbyFaces, PaintedButton,
  relanceContainer, relanceEyebrow, relanceH1, relanceLink, relanceMain, relanceRule, relanceSmall, relanceText,
  type RelanceFace,
} from './_relance-parts.tsx'

const SITE_URL = "https://guardiens.fr"

/**
 * Carte gardien du J+3. Les données transmises se limitent au prénom, à la
 * ville, à la photo et à la distance arrondie au kilomètre : les coordonnées
 * exactes des gardiens restent côté base.
 */
export interface OwnerTopSitter {
  id: string
  first_name?: string | null
  city?: string | null
  avatar_url?: string | null
  distance_km?: number | null
  url?: string | null
}

interface Props {
  firstName?: string
  city?: string
  nearby_sitters_count?: number
  radius_km?: number
  top_3_sitter_names?: string[]
  top_3_sitters?: OwnerTopSitter[]
  /** Libellé « N gardiens à moins de 50 km de {commune} » (owner-nearby.ts). */
  nearbySittersLabel?: string | null
  /** Vrai quand une annonce commencée attend le propriétaire. */
  hasDraft?: boolean
  /** Lien direct vers le brouillon (/sits/create?resume=…). */
  resumeUrl?: string
}

const Email = ({
  firstName, city, nearby_sitters_count, nearbySittersLabel, top_3_sitters, hasDraft, resumeUrl,
}: Props) => {
  const name = (firstName || '').trim()
  const label = typeof nearbySittersLabel === 'string' && nearbySittersLabel.trim() ? nearbySittersLabel.trim() : null
  const faces = (label && Array.isArray(top_3_sitters) ? top_3_sitters : [])
    .filter((s) => s && s.avatar_url && (s.first_name || '').trim())
    .slice(0, 3)
    .map((s, i) => ({
      id: String(s.id ?? i), first_name: (s.first_name || '').trim(), avatar_url: s.avatar_url || undefined,
      distance_km: typeof s.distance_km === 'number' ? Math.round(s.distance_km) : 0, url: s.url || undefined,
    })) as RelanceFace[]
  const count = typeof nearby_sitters_count === 'number' ? Math.floor(nearby_sitters_count) : 0
  const others = nearbyOthersLine(count, faces.length, label)
  const place = typeof city === 'string' && city.trim() ? `Autour de ${city.trim()}` : 'Autour de vous'
  const utm = 'utm_source=email&utm_campaign=owner_no_sit&utm_medium=j3'
  const publishUrl = `${SITE_URL}/sits/create?${utm}`
  const draftUrl = resumeUrl || `${SITE_URL}/dashboard?${utm}`
  const hello = name ? `Bonjour ${name},` : 'Bonjour,'

  return (
    <Html lang="fr" dir="ltr">
      <BrandedHead />
      <Preview>{j3Preheader(label ? faces.length : 0)}</Preview>
      <Body style={relanceMain}>
        <Container style={relanceContainer} className="em-container">
          <BrandHeader />
          <EmailArt name="rencontre" />
          <Text style={relanceEyebrow}>{place}</Text>
          <Heading style={relanceH1}>
            {label && count > 0
              ? (count === 1 ? 'Un gardien à proximité de chez vous' : `${count} gardiens à proximité de chez vous`)
              : 'Votre première annonce se prépare depuis votre téléphone'}
          </Heading>

          {label ? (
            <Text style={relanceText}>
              {faces.length > 0
                ? `${hello} ${faces.length === 1 ? 'voici l’un d’entre eux' : `voici ${faces.length === 2 ? 'deux' : 'trois'} d’entre eux`}. Ils gardent des maisons et des animaux près de chez vous.`
                : `${hello} autour de vous : ${label}.`}
            </Text>
          ) : (
            <Text style={relanceText}>{hello} vos dates, votre logement, une photo : votre annonce tient en trois étapes.</Text>
          )}

          <NearbyFaces faces={faces} others={faces.length > 0 ? others : null} />

          <Text style={relanceText}>
            Votre annonce leur permet de vous écrire. Vous échangez avec les candidats, et c'est vous qui choisissez.
          </Text>

          <PaintedButton href={publishUrl}>Publier mon annonce</PaintedButton>

          {hasDraft ? (
            <Text style={relanceSmall}>
              Votre annonce commencée vous attend&nbsp;:{' '}
              <a href={draftUrl} style={relanceLink}>reprendre mon brouillon</a>.
            </Text>
          ) : null}

          <Hr style={relanceRule} />
          <Text style={relanceSmall}>
            Vous restez chez vous cet hiver&nbsp;?{' '}
            <a href={`${SITE_URL}/petites-missions?${utm}`} style={relanceLink}>Demandez un coup de main</a> ou{' '}
            <a href={`${SITE_URL}/sorties?${utm}`} style={relanceLink}>rejoignez une sortie</a> près de chez vous.
          </Text>
          <Text style={relanceSmall}>Guardiens est gratuit. Une question&nbsp;? Répondez à cet email, nous lisons tout.</Text>
          <FoundersSignature />
          <LegalFooter
            purpose="l'accompagnement à la prise en main de votre compte"
            basis="6.1.f"
            signoff={false}
            extra="Vous recevez ce message en tant que membre de Guardiens. Vos préférences d'email se règlent depuis votre espace personnel."
          />
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const n = typeof d?.nearby_sitters_count === 'number' ? d.nearby_sitters_count : 0
    const cityLabel = d?.city || 'chez vous'
    if (n === 0) return 'Votre première annonce, depuis votre téléphone'
    if (n === 1) return `Un gardien à proximité de ${cityLabel}`
    return `${n} gardiens à proximité de ${cityLabel}`
  },
  displayName: 'Propriétaire sans annonce, J+3',
  previewData: {
    firstName: 'Camille',
    city: 'Lyon',
    nearby_sitters_count: 137,
    nearbySittersLabel: '137 gardiens à moins de 50 km de Lyon',
    radius_km: 50,
    top_3_sitter_names: ['Théo (Lyon)', 'Marie (Villeurbanne)', 'Sofia (Bron)'],
    top_3_sitters: [
      { id: '11111111-1111-1111-1111-111111111111', first_name: 'Théo', city: 'Lyon', avatar_url: 'https://guardiens.fr/email/exemple-giulia.jpg', distance_km: 3, url: 'https://guardiens.fr/gardiens/11111111-1111-1111-1111-111111111111' },
      { id: '22222222-2222-2222-2222-222222222222', first_name: 'Marie', city: 'Villeurbanne', avatar_url: 'https://guardiens.fr/email/exemple-nadia.jpg', distance_km: 6, url: 'https://guardiens.fr/gardiens/22222222-2222-2222-2222-222222222222' },
      { id: '33333333-3333-3333-3333-333333333333', first_name: 'Sofia', city: 'Bron', avatar_url: 'https://guardiens.fr/email/exemple-rania.jpg', distance_km: 9, url: 'https://guardiens.fr/gardiens/33333333-3333-3333-3333-333333333333' },
    ],
    hasDraft: true,
    resumeUrl: 'https://guardiens.fr/sits/create?resume=00000000-0000-0000-0000-000000000000&utm_source=email&utm_campaign=owner_no_sit&utm_medium=j3',
  },
} satisfies TemplateEntry
