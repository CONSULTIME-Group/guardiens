// Lot ASSO-5c : prévenir les volontaires d'une association, à la main, depuis l'administration.
//  - count : combien de personnes le recevraient
//  - test  : l'email part à l'administrateur qui le demande, à lui seul
//  - send  : un email par personne ; le nombre annoncé à l'écran doit encore être le bon
// Les règles (accord, département, cause, un par mois) vivent en base : association_call_recipients.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { requireAdminOrServiceRole } from '../_shared/require-admin.ts'
import { OUTBOUND_SEND_SPACING_MS, sendWithinRateLimit } from '../_shared/outbound-rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const denied = await requireAdminOrServiceRole(req, corsHeaders)
  if (denied) return denied

  const url = Deno.env.get('SUPABASE_URL')!
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const db = createClient(url, key)
  const body = await req.json().catch(() => ({}))
  const mode = String(body.mode ?? '')
  const title = String(body.title ?? '').trim()
  const message = String(body.message ?? '').trim()

  const { data: association, error: associationError } = await db
    .from('animal_associations').select('id, slug, status').eq('id', String(body.association_id ?? '')).maybeSingle()
  if (associationError || !association || association.status !== 'published') return json({ error: 'Association introuvable ou masquée' }, 404)

  const { data: people, error: peopleError } = await db.rpc('association_call_recipients', { p_association: association.id })
  if (peopleError) return json({ error: "Les destinataires n'ont pas pu être lus" }, 500)
  const recipients = (people ?? []) as { user_id: string; first_name: string | null; email: string }[]
  if (mode === 'count') return json({ count: recipients.length })

  if (!title || title.length > 90 || !message || message.length > 1200) return json({ error: 'Titre (90 caractères) et message (1 200) à compléter' }, 400)

  const send = (email: string, firstName: string | null, idempotencyKey: string, test = false) => () =>
    fetch(`${url}/functions/v1/send-transactional-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, apikey: key },
      body: JSON.stringify({
        templateName: 'association-call',
        recipientEmail: email,
        idempotencyKey,
        templateData: { firstName, title, message, link: `https://guardiens.fr/associations/${association.slug}`, ...(test ? { __urgent: true } : {}) },
      }),
    }).then(async (r) => ({ ok: r.ok, status: r.status, body: await r.text() }))

  const startedAtMs = Date.now()
  if (mode === 'test') {
    const { data: caller } = await db.auth.getUser((req.headers.get('Authorization') ?? '').replace('Bearer ', ''))
    const email = caller?.user?.email
    if (!email) return json({ error: 'Adresse de test introuvable' }, 400)
    const result = await sendWithinRateLimit(send(email, null, `association-call-test-${crypto.randomUUID()}`, true), { startedAtMs })
    return result.kind === 'sent' ? json({ sent: 1, to: email }) : json({ error: result.detail }, 502)
  }

  if (mode !== 'send') return json({ error: 'Mode inconnu' }, 400)
  if (Number(body.expected_count) !== recipients.length || recipients.length === 0) {
    return json({ error: 'Le nombre de destinataires a changé', count: recipients.length }, 409)
  }

  let sent = 0
  let failed = 0
  let left = 0
  for (const [index, person] of recipients.entries()) {
    const { data: claim, error: claimError } = await db.rpc('association_call_claim', { p_association: association.id, p_user: person.user_id })
    if (claimError) { failed++; continue }
    if (!claim) continue
    const result = await sendWithinRateLimit(send(person.email, person.first_name, `association-call-${claim}`), { startedAtMs })
    if (result.kind === 'sent') { sent++ } else {
      const { error: releaseError } = await db.from('association_calls').delete().eq('id', claim)
      if (releaseError) console.error('[send-association-call] réserve non rendue', releaseError.message)
      if (result.kind === 'rate_limited') { left = recipients.length - index; break }
      console.error('[send-association-call] envoi refusé', result.detail)
      failed++
    }
    await new Promise((r) => setTimeout(r, OUTBOUND_SEND_SPACING_MS))
  }
  return json({ sent, failed, left })
})
