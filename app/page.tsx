import { RecentConcerts } from '@/components/home/RecentConcerts'
import { createClient } from '@/utils/supabase/server'
import { getTranslations } from 'next-intl/server'
import { Temporal } from 'temporal-polyfill'
import { RecentlyAdded } from '@/components/home/RecentlyAdded'
import { LatestActivity } from '@/components/home/LatestActivity'
import { Suspense } from 'react'
import { io } from 'next/cache'
import { ConcertCardSkeleton } from '@/components/shared/skeleton'

async function fetchData() {
  const supabase = await createClient()
  await io()
  const today = Temporal.Now.plainDateISO()

  const { data: concerts, error: concertsError } = await supabase
    .from('concerts')
    .select(
      `*,
      festival_root:festival_roots(id, name),
      bands:j_concert_bands(item_index, ...bands(*, genres(*))),
      bands_seen:j_bands_seen(*),
      location:locations(*)`
    )
    .lte('date_start', today)
    .order('date_start', { ascending: false })
    .order('item_index', { referencedTable: 'j_concert_bands', ascending: true })
    .limit(25)

  if (concertsError) {
    throw concertsError
  }

  const fanIds = Array.from(
    new Set(concerts.flatMap(item => item.bands_seen?.map(b => b.user_id) ?? []))
  )

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('*')
    .in('id', fanIds)

  if (profilesError) {
    throw profilesError
  }

  const { data: recentlyAddedConcerts, error: recentlyAddedConcertsError } = await supabase
    .from('concerts')
    .select(
      `*,
      festival_root:festival_roots(id, name),
      location:locations(*),
      bands:j_concert_bands(*, ...bands(*, genres(*))),
      bands_seen:j_bands_seen(*),
      creator:profiles!concerts_creator_id_fkey(*)`
    )
    .order('created_at', { ascending: false })
    .limit(3)

  if (recentlyAddedConcertsError) {
    throw recentlyAddedConcertsError
  }

  return {
    concerts,
    profiles,
    recentlyAddedConcerts,
    today: today.toString(),
  }
}

async function HomeData() {
  const { concerts, profiles, recentlyAddedConcerts, today } = await fetchData()

  return (
    <>
      <RecentConcerts concerts={concerts} profiles={profiles} today={today} />
      <RecentlyAdded concerts={recentlyAddedConcerts} />
    </>
  )
}

function HomeDataFallback() {
  return (
    <>
      <section>
        <div className="mb-4 h-6 w-48 animate-pulse rounded bg-slate-700" />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <ConcertCardSkeleton key={index} orientation="vertical" />
          ))}
        </div>
      </section>
      <section className="mt-6 md:mt-8">
        <div className="mb-4 h-6 w-40 animate-pulse rounded bg-slate-700" />
        <div className="grid gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <ConcertCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </>
  )
}

function LatestActivityFallback() {
  return (
    <section className="mt-6 md:mt-8">
      <div className="mb-4 h-6 w-44 animate-pulse rounded bg-slate-700" />
      <ConcertCardSkeleton />
    </section>
  )
}

export default async function HomePage() {
  const t = await getTranslations('HomePage')

  return (
    <main className="container">
      <h1 className="sr-only">{t('home')}</h1>
      <Suspense fallback={<HomeDataFallback />}>
        <HomeData />
      </Suspense>
      <Suspense fallback={<LatestActivityFallback />}>
        <LatestActivity />
      </Suspense>
    </main>
  )
}
