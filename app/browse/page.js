import Nav from '@/components/Nav'
import BrowseGrid from '@/components/BrowseGrid'
import { createClient } from '@/utils/supabase/server'
import { fetchCategories } from '@/lib/categories'

export const dynamic = 'force-dynamic'

export default async function BrowsePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const categories = await fetchCategories(supabase)

  // The viewer's community — folks keeps each community's listings separate.
  let communityId = null
  let communityName = null
  if (user) {
    const { data: me } = await supabase
      .from('profiles').select('community_id, community:communities(name)').eq('id', user.id).maybeSingle()
    communityId = me?.community_id || null
    communityName = me?.community?.name || null
  }

  let items = []
  try {
    let query = supabase
      .from('items')
      .select('id, title, fee_per_day, is_free, status, category, photos, created_at, owner:profiles(full_name, rating_avg, sub_area)')
      .eq('status', 'available')
      .order('created_at', { ascending: false })
      .limit(100)
    if (user) query = query.neq('owner_id', user.id) // hide your own listings here
    if (communityId) query = query.eq('community_id', communityId) // only your community
    const { data, error } = await query
    if (error) throw error
    items = data || []
  } catch (e) {
    items = []
  }

  return (
    <>
      <Nav />
      <main className="container page zoom-page">
        <BrowseGrid items={items} categories={categories} communityName={communityName} />
      </main>
    </>
  )
}
