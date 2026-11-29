import { NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const dynamic = 'force-dynamic'

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

// Tells the client whether an email belongs to an existing folks account, so the
// "Forgot password" flow can say "no account found" instead of silently pretending
// to send a reset. Uses the service-role client to read notify_email (RLS-protected),
// and never exposes anything beyond a yes/no.
export async function POST(req) {
  let body = {}
  try { body = await req.json() } catch (_) {}
  const email = String(body.email || '').trim().toLowerCase()
  if (!isEmail(email)) return NextResponse.json({ exists: false })

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('profiles')
    .select('id')
    .eq('notify_email', email)
    .limit(1)
    .maybeSingle()

  if (error) return NextResponse.json({ error: 'check-failed' }, { status: 500 })
  return NextResponse.json({ exists: !!data })
}
