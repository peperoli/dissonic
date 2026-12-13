import { Comparison } from '@/components/profile/Comparison'
import { ConcertsByWeekday } from '@/components/profile/ConcertsByWeekday'
import { ConcertsByYear } from '@/components/profile/ConcertsByYear'
import { ConcertStats } from '@/components/profile/ConcertStats'
import { PieCharts } from '@/components/profile/PieCharts'
import { TopBands } from '@/components/profile/TopBands'
import { TopLocations } from '@/components/profile/TopLocations'
import { createClient } from '@/utils/supabase/server'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

async function fetchData(username: string) {
  const supabase = await createClient()

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .single()

  if (error) {
    throw error
  }

  return { session, profile }
}

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const { profile, session } = await fetchData(decodeURIComponent(username))
  return (
    <section className="grid gap-4">
      {session && session.user.id !== profile.id && <Comparison profileId={profile.id} />}
      <TopBands profileId={profile.id} />
      <ConcertsByYear profileId={profile.id} />
      <div className="grid gap-4 md:grid-cols-2">
        <PieCharts profileId={profile.id} />
        <ConcertsByWeekday profileId={profile.id} />
      </div>
      <ConcertStats profileId={profile.id} />
      <TopLocations profileId={profile.id} />
    </section>
  )
}
