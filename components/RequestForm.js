'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { notify } from '@/lib/notify'

export default function RequestForm({ item, isSample }) {
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [message, setMessage] = useState('')

  // Today in local time (YYYY-MM-DD) — used to grey out past dates in the pickers.
  const pad = (n) => String(n).padStart(2, '0')
  const now = new Date()
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

  async function submit(e) {
    e.preventDefault()
    setError('')

    // Sample listings are placeholders — just show the success state.
    if (isSample) { setSent(true); return }

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      router.push('/login')
      return
    }

    const { data: created, error } = await supabase.from('bookings').insert({
      item_id: item.id,
      borrower_id: user.id,
      lender_id: item.owner_id,
      start_date: start || null,
      end_date: end || null,
      message,
      fee_total: 0,
    }).select('id').single()
    setLoading(false)
    if (error) { setError(error.message); return }
    // Email the owner that they have a new request (best-effort).
    if (created?.id) notify({ type: 'request', bookingId: created.id })
    setSent(true)
  }

  if (sent) {
    return (
      <div className="sent">
        <div className="burst">🎉</div>
        <h3>Request sent!</h3>
        <p>We’ll let you know as soon as the owner responds.</p>
        {item.deposit > 0 && (
          <p className="dep-reminder">Bring the <b>AED {item.deposit} refundable deposit</b> at pickup — you’ll get it back when you return the item safely.</p>
        )}
        <ol className="stepper">
          <li className="done">Requested</li>
          <li className="now">Waiting for the owner to accept</li>
          <li>Arrange an easy pickup</li>
          <li>Return &amp; leave a review</li>
        </ol>
      </div>
    )
  }

  if (!open) {
    return <button className="btn full" onClick={() => setOpen(true)}>Request to borrow</button>
  }

  return (
    <form onSubmit={submit} className="reqform">
      {error && <div className="err">{error}</div>}
      <div className="daterow">
        <label className="datebox">
          <small>Pickup</small>
          <input type="date" min={todayStr} value={start} onChange={(e) => setStart(e.target.value)} required />
        </label>
        <label className="datebox">
          <small>Return</small>
          <input type="date" min={start || todayStr} value={end} onChange={(e) => setEnd(e.target.value)} required />
        </label>
      </div>
      <label className="label" style={{ marginTop: 12 }}>Message to the owner</label>
      <textarea
        className="input"
        rows={3}
        placeholder="Hi! Could I borrow this for the weekend?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      {item.deposit > 0 && (
        <p className="dep-reminder" style={{ marginTop: 12 }}>
          This item has a <b>AED {item.deposit} refundable deposit</b>, returned to you when you give it back safely.
        </p>
      )}
      <button className="btn full" style={{ marginTop: 14 }} disabled={loading}>
        {loading ? 'Sending…' : 'Send request'}
      </button>
    </form>
  )
}
