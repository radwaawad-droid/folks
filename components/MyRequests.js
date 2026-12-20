'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

// The signed-in member's own "Wanted" posts, shown on their profile with a way
// to delete each one. Deleting an item_request cascades to its replies and
// messages (FK on delete cascade), and RLS lets a requester delete their own.
export default function MyRequests({ requests = [], emoji = {} }) {
  const supabase = createClient()
  const [items, setItems] = useState(requests)
  const [busyId, setBusyId] = useState(null)

  async function del(id) {
    if (!confirm('Delete this wanted post? This also removes any replies to it. This can’t be undone.')) return
    setBusyId(id)
    const { error } = await supabase.from('item_requests').delete().eq('id', id)
    setBusyId(null)
    if (error) { alert('Sorry — couldn’t delete that. Please try again.'); return }
    setItems((xs) => xs.filter((x) => x.id !== id))
  }

  if (!items.length) {
    return (
      <div className="empty">
        You haven’t asked for anything yet. <a className="linkish" href="/requests/new">Post a wanted request →</a>
      </div>
    )
  }

  return (
    <div className="rows">
      {items.map((r) => {
        const n = r.replies?.length || 0
        const closed = r.status === 'closed'
        return (
          <div className="row" key={r.id}>
            <div className="req-emoji">{emoji[r.category] || '📦'}</div>
            <div className="row-main">
              <b>{r.title}</b>
              <small>
                {closed ? 'Found' : 'Open'} · {n} {n === 1 ? 'reply' : 'replies'}
                {r.days_needed ? ` · needs ${r.days_needed} day${r.days_needed === 1 ? '' : 's'}` : ''}
              </small>
            </div>
            <Link className="btn sm ghost" href={`/requests/${r.id}`}>View</Link>
            <button className="btn sm del-btn" disabled={busyId === r.id} onClick={() => del(r.id)}>
              {busyId === r.id ? 'Deleting…' : 'Delete'}
            </button>

            <style jsx>{`
              .del-btn{background:#fff;color:var(--coral);border:1.5px solid var(--coral);box-shadow:none}
              .del-btn:disabled{opacity:.6}
            `}</style>
          </div>
        )
      })}
    </div>
  )
}
