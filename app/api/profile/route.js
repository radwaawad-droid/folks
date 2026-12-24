import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Saves changes to the signed-in member's own profile (name, neighbourhood,
// community, avatar). Community is resolved to its id on the server with the
// admin client so it works regardless of RLS on the communities table, and
// returns a clear error if the chosen community row doesn't exist yet.
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}))
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })

    const fullName = String(body.full_name || '').trim()
    const subArea = String(body.sub_area || '').trim()
    const communityName = String(body.community || '').trim()
    const avatarUrl = body.avatar_url ?? null
    if (!fullName) return NextResponse.json({ ok: false, error: 'Please add your name.' }, { status: 400 })

    const update = {
      full_name: fullName,
      sub_area: subArea || null,
      avatar_url: avatarUrl,
    }

    // Resolve the chosen community to its id (service-role read bypasses RLS).
    if (communityName) {
      const admin = createAdminClient()
      const { data: comm } = await admin
        .from('communities').select('id').eq('name', communityName).maybeSingle()
      if (!comm) {
        return NextResponse.json({
          ok: false,
          error: `“${communityName}” isn’t set up yet. Please try again shortly.`,
        }, { status: 400 })
      }
      update.community_id = comm.id
    }

    // The update itself runs as the user, so RLS still guards it to their row.
    const { error } = await supabase.from('profiles').update(update).eq('id', user.id)
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
