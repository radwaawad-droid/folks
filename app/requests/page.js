import Link from 'next/link'
import Nav from '@/components/Nav'
import { createClient } from '@/utils/supabase/server'
import { fetchCategories } from '@/lib/categories'

export const dynamic = 'force-dynamic'

export default async function RequestsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const cats = await fetchCategories(supabase)
  const CAT_EMOJI = Object.fromEntries(cats.map((c) => [c.key, c.emoji]))

  // Opening the board clears the "new requests" dot in the nav, and tells us
  // which community's wanted posts to show (folks keeps communities separate).
  let communityId = null
  if (user) {
    const { data: me } = await supabase
      .from('profiles').select('community_id').eq('id', user.id).maybeSingle()
    communityId = me?.community_id || null
    await supabase.from('profiles')
      .update({ wanted_seen_at: new Date().toISOString() }).eq('id', user.id)
  }

  let reqQuery = supabase
    .from('item_requests')
    .select('*, requester:profiles!requester_id(full_name, sub_area), replies:request_replies(id)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
  if (communityId) reqQuery = reqQuery.eq('community_id', communityId)
  const { data: requests = [] } = await reqQuery

  return (
    <>
      <Nav />
      <main className="container page">
        <Link href="/browse" className="linkish" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>
          Home
        </Link>
        <div className="sec-head" style={{ marginTop: 6 }}>
          <div>
            <h1 className="sec-title" style={{ margin: 0 }}>Wanted in Arabian Ranches</h1>
            <p className="muted-sub" style={{ margin: '6px 0 0' }}>Can’t find something? Ask your neighbours — someone nearby probably has it.</p>
          </div>
          {user && <Link href="/requests/new" className="btn">＋ Post a request</Link>}
        </div>

        {requests.length === 0 ? (
          <div className="empty">
            No open requests yet. {user
              ? <Link className="linkish" href="/requests/new">Post the first one →</Link>
              : <Link className="linkish" href="/">Sign in to post a request →</Link>}
          </div>
        ) : (
          <div className="rows">
            {requests.map((r) => (
              <Link className="row thread-link" key={r.id} href={`/requests/${r.id}`}>
                <div className="req-emoji">{CAT_EMOJI[r.category] || '📦'}</div>
                <div className="row-main">
                  <b>{r.title}</b>
                  <small>
                    {r.requester?.full_name || 'A neighbour'}
                    {r.requester?.sub_area ? ` · ${r.requester.sub_area}` : ''}
                    {r.days_needed ? ` · needs ${r.days_needed} day${r.days_needed === 1 ? '' : 's'}` : ''}
                  </small>
                </div>
                <span className="reply-count">{(r.replies?.length || 0)} {(r.replies?.length === 1) ? 'reply' : 'replies'}</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
