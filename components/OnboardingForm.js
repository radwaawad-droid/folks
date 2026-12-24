'use client'

import { useState } from 'react'
import { COMMUNITIES, COMMUNITY_NAMES, DEFAULT_COMMUNITY, subAreaGroups } from '@/lib/communities'

export default function OnboardingForm({ defaultName = '' }) {
  const [fullName, setFullName] = useState(defaultName)
  const [community, setCommunity] = useState(DEFAULT_COMMUNITY)
  const [subArea, setSubArea] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!fullName.trim() || !subArea) { setError('Please add your name and community.'); return }
    setLoading(true); setError('')
    try {
      const r = await fetch('/api/onboard', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim(), sub_area: subArea, community }),
      })
      const j = await r.json()
      if (!j.ok) { setError(j.error || 'Something went wrong.'); setLoading(false); return }
      window.location.href = '/browse'
    } catch (e) { setError(String(e)); setLoading(false) }
  }

  return (
    <form onSubmit={submit}>
      {error && <div className="err">{error}</div>}

      <label className="label">Full name</label>
      <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)}
        placeholder="e.g. Radwa Awad" required />

      {COMMUNITY_NAMES.length > 1 && (
        <>
          <label className="label" style={{ marginTop: 14 }}>Your community</label>
          <select className="input" value={community}
            onChange={(e) => { setCommunity(e.target.value); setSubArea('') }} required>
            {COMMUNITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </>
      )}

      <label className="label" style={{ marginTop: 14 }}>Neighbourhood in {community}</label>
      <select className="input" value={subArea} onChange={(e) => setSubArea(e.target.value)} required>
        <option value="">Select your neighbourhood…</option>
        {subAreaGroups(community).map((g, i) => g.group
          ? <optgroup key={g.group} label={g.group}>
              {g.options.map((a) => <option key={a} value={a}>{a}</option>)}
            </optgroup>
          : g.options.map((a) => <option key={a} value={a}>{a}</option>)
        )}
      </select>

      <button className="btn full" style={{ marginTop: 16 }} disabled={loading}>
        {loading ? 'Please wait…' : 'Continue'}
      </button>
    </form>
  )
}
