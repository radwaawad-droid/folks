import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { avatarColor } from '@/lib/avatar'

export default async function Nav() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let initial = 'Y'
  let avatarName = ''
  let avatarUrl = null
  let isAdmin = false
  let locationName = 'Arabian Ranches'
  let pendingRequests = 0
  let unreadMessages = 0
  let wantedNew = false

  if (user) {
    // Run the independent lookups together instead of one after another.
    const [{ data: profile }, { count: reqCount }, { data: myBookings }, { data: myReqs }] = await Promise.all([
      supabase.from('profiles').select('full_name, avatar_url, banned, is_admin, wanted_seen_at, community_id, community:communities(name)').eq('id', user.id).maybeSingle(),
      supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('lender_id', user.id).eq('status', 'requested'),
      supabase.from('bookings').select('id').or(`borrower_id.eq.${user.id},lender_id.eq.${user.id}`),
      supabase.from('item_requests').select('id').eq('requester_id', user.id),
    ])
    // Banned members are signed out of the app everywhere Nav renders.
    if (profile?.banned) redirect('/suspended')
    initial = (profile?.full_name || 'Y').charAt(0).toUpperCase()
    avatarName = profile?.full_name || ''
    avatarUrl = profile?.avatar_url || null
    isAdmin = !!profile?.is_admin
    if (profile?.community?.name) locationName = profile.community.name
    pendingRequests = reqCount || 0

    const bookingIds = (myBookings || []).map((b) => b.id)
    const myReqIds = (myReqs || []).map((r) => r.id)

    // Wanted conversations I'm part of (as the neighbour who offered, or as the
    // requester whose post got offers).
    const replyQ = myReqIds.length
      ? supabase.from('request_replies').select('id').or(`responder_id.eq.${user.id},request_id.in.(${myReqIds.join(',')})`)
      : supabase.from('request_replies').select('id').eq('responder_id', user.id)

    const [{ count: newWanted }, bookingMsg, { data: myReplies }] = await Promise.all([
      (profile?.community_id
        ? supabase.from('item_requests')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'open').neq('requester_id', user.id)
            .eq('community_id', profile.community_id)
            .gt('created_at', profile?.wanted_seen_at || '1970-01-01T00:00:00Z')
        : supabase.from('item_requests')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'open').neq('requester_id', user.id)
            .gt('created_at', profile?.wanted_seen_at || '1970-01-01T00:00:00Z')),
      bookingIds.length
        ? supabase.from('messages').select('id', { count: 'exact', head: true })
            .in('booking_id', bookingIds).neq('sender_id', user.id).is('read_at', null)
        : Promise.resolve({ count: 0 }),
      replyQ,
    ])
    wantedNew = (newWanted || 0) > 0

    const replyIds = (myReplies || []).map((r) => r.id)
    const { count: reqMsgUnread } = replyIds.length
      ? await supabase.from('request_messages').select('id', { count: 'exact', head: true })
          .in('reply_id', replyIds).neq('sender_id', user.id).is('read_at', null)
      : { count: 0 }

    unreadMessages = (bookingMsg?.count || 0) + (reqMsgUnread || 0)
  }

  const Avatar = () => (
    <Link href="/profile" className="avatar nav-avatar nav-badge-wrap" title="Your profile"
      style={avatarUrl ? undefined : { background: avatarColor(avatarName) }}>
      {avatarUrl ? <img className="avatar-img" src={avatarUrl} alt="" /> : initial}
      {pendingRequests > 0 && <span className="nav-badge nav-badge-dot">{pendingRequests}</span>}
    </Link>
  )

  return (
    <>
      {/* top bar — clean on every screen */}
      <nav className="nav">
        <div className="container nav-inner">
          <Link href="/browse" className="logo">folks <span className="d" /></Link>
          <span className="locpill">{locationName}</span>
          <div className="nav-spacer" />
          {user ? (
            <>
              {/* desktop-only text links */}
              <Link href="/requests" className="nav-link nav-badge-wrap nav-desktop">
                Wanted
                {wantedNew && <span className="nav-dot" />}
              </Link>
              <Link href="/messages" className="nav-link nav-badge-wrap nav-desktop">
                Messages
                {unreadMessages > 0 && <span className="nav-badge">{unreadMessages}</span>}
              </Link>
              {isAdmin && <Link href="/admin" className="nav-link nav-desktop">Admin</Link>}
              <Link href="/list" className="btn nav-desktop" style={{ whiteSpace: 'nowrap' }}>＋ List an item</Link>
              <Avatar />
            </>
          ) : (
            <Link href="/" className="btn" style={{ whiteSpace: 'nowrap' }}>Sign in</Link>
          )}
        </div>
      </nav>

      {/* bottom tab bar — mobile only, shown when signed in */}
      {user && (
        <nav className="tabbar">
          <Link href="/browse" className="tab">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>
            <span>Browse</span>
          </Link>
          <Link href="/requests" className="tab nav-badge-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 10H5a1 1 0 0 0-1 1z"/><path d="M17 8.5a4.5 4.5 0 0 1 0 7"/></svg>
            <span>Wanted</span>
            {wantedNew && <span className="nav-dot" />}
          </Link>
          <Link href="/list" className="tab tab-add">
            <span className="tab-plus">＋</span>
            <span>List</span>
          </Link>
          <Link href="/messages" className="tab nav-badge-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.4 8.4 0 0 1-12 7.5L3 21l2-6a8.4 8.4 0 1 1 16-3.5z"/></svg>
            <span>Messages</span>
            {unreadMessages > 0 && <span className="nav-badge tab-badge">{unreadMessages}</span>}
          </Link>
        </nav>
      )}
    </>
  )
}
