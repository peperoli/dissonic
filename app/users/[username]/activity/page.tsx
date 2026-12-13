import { ActivityList } from '@/components/activity/ActivityList'
import { Database, Tables } from '@/types/supabase'
import { createClient } from '@/utils/supabase/server'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export type ActivityItemT = Database['public']['Views']['activities']['Row'] & {
  user: Tables<'profiles'>
  created_at: string
}

async function fetchData({
  username,
  searchParams,
}: {
  username: string
  searchParams: { size?: string }
}) {
  const supabase = await createClient()

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .single()

  if (profileError) {
    throw profileError
  }

  const { data, count, error } = await supabase
    .from('activities')
    .select('*', { count: 'estimated' })
    .overlaps('user_id', [profile.id])
    .order('created_at', { ascending: false })
    .limit(searchParams.size ? parseInt(searchParams.size) : 50)
    .overrideTypes<ActivityItemT[], { merge: false }>()

  if (error) {
    throw error
  }

  return { data, count, profileId: profile.id }
}

export default async function ActivityPage(props: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ size?: string }>
}) {
  const { username } = await props.params
  const searchParams = await props.searchParams
  const { profileId, ...activities } = await fetchData({
    username: decodeURIComponent(username),
    searchParams,
  })

  return (
    <section className="grid gap-6">
      <ActivityList activities={activities} profileId={profileId} />
    </section>
  )
}
