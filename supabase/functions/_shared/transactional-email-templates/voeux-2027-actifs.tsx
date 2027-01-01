import * as React from 'npm:react@18.3.1'
import type { TemplateEntry } from './registry.ts'
import { voeuxSubject } from '../voeux-2027-copy.ts'
import { Voeux2027Email } from './voeux-2027.tsx'

// Lot VOEUX3 (01/01/2027) : les mêmes vœux, avec l'invitation Trustpilot, aux membres actifs.
const Voeux2027ActifsEmail = ({ firstName }: { firstName?: string }) => <Voeux2027Email firstName={firstName} trustpilot />

export const template = {
  component: Voeux2027ActifsEmail,
  subject: (d: Record<string, any>) => voeuxSubject(d ?? {}),
  displayName: 'Vœux 2027 aux membres actifs, avec Trustpilot',
  previewData: { firstName: 'Camille' },
} satisfies TemplateEntry
