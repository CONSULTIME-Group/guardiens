// Lot REL2 (22/12/2026) : règles communes aux relances des propriétaires. Les textes
// du rappel de brouillon sont dans bro1-copy.ts depuis le lot BRO1. Module pur, sans
// dépendance Deno : lu par les gabarits et par Vitest.

import { parisDay } from './rel1-copy.ts'

/** Départ à 7 jours ou moins : la relance le dit en titre. */
export const DRAFT_URGENT_DAYS = 7

/** Jours entiers entre aujourd'hui et le départ, null sans date lisible ou départ passé. */
export function daysUntilStart(startDate: string | null | undefined, today = parisDay(Date.now())): number | null {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(startDate ?? ''))
  if (!m) return null
  const diff = Math.round((Date.parse(`${m[1]}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000)
  return Number.isFinite(diff) && diff >= 0 ? diff : null
}

/** « et 39 autres gardiens à moins de 50 km de Lyon », ou le libellé entier sans visage affiché. */
export function nearbyOthersLine(count: number | null | undefined, shown: number, label: string | null | undefined): { strong: string; rest: string } | null {
  const text = typeof label === 'string' ? label.trim() : ''
  if (!text || typeof count !== 'number' || count <= 0) return null
  const m = /^(\d[\d\s\u00A0\u202F]*\s*gardiens?)\s+(.*)$/.exec(text)
  if (!m) return { strong: '', rest: text }
  if (shown <= 0) return { strong: m[1], rest: m[2] }
  const others = Math.floor(count) - shown
  if (others <= 0) return null
  return { strong: others === 1 ? 'et 1 autre gardien' : `et ${others} autres gardiens`, rest: m[2] }
}
