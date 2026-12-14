import { SortSelect } from '@/components/users/SortSelect'
import { UserItem } from '@/components/users/UserItem'
import { Database } from '@/types/supabase'
import { createClient } from '@/utils/supabase/server'
import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('UsersPage')

  return {
    title: `${t('fans')} • Dissonic`,
  }
}

type SearchParams = {
  sort_by?: string
  sort_asc?: 'true' | 'false'
}

export type ProfileStat = Database['public']['Views']['profile_stats']['Row']

async function fetchProfiles(options: SearchParams): Promise<ProfileStat[]> {
  const supabase = await createClient()
  let query = supabase.from('profile_stats').select('*')

  if (!options.sort_by || options.sort_by === 'concert_count') {
    query = query
      .order('concert_count', { ascending: options.sort_asc === 'true' })
      .order('band_count', { ascending: options.sort_asc === 'true' })
  } else if (options.sort_by === 'bands_count') {
    query = query
      .order('band_count', { ascending: options.sort_asc === 'true' })
      .order('concert_count', { ascending: options.sort_asc === 'true' })
  } else {
    query = query.order(options.sort_by, { ascending: options.sort_asc === 'true' })
  }

  const { data, error } = await query

  if (error) {
    throw error
  }

  return data
}

async function UsersContent(props: { searchParams: Promise<SearchParams> }) {
  const searchParams = await props.searchParams
  const profileStats = await fetchProfiles(searchParams)
  const t = await getTranslations('UsersPage')
  return (
    <main className="container">
      <h1>{t('fans')}</h1>
      <div className="-mx-4 grid grid-cols-3 gap-4 bg-radial-gradient from-blue/20 via-slate-800 to-slate-800 p-6 md:m-0 md:grid-cols-4 md:rounded-2xl">
        <div className="col-span-full">
          <div className="w-fit">
            <SortSelect />
          </div>
        </div>
        {profileStats.map((profileStat, index) => (
          <UserItem key={profileStat.id} profileStat={profileStat} index={index} />
        ))}
      </div>
    </main>
  )
}

function UsersFallback() {
  return (
    <main className="container">
      <div className="mb-6 h-8 w-40 animate-pulse rounded bg-slate-700" />
      <div className="grid grid-cols-3 gap-4 md:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-lg bg-slate-800"
          />
        ))}
      </div>
    </main>
  )
}

export default function Page(props: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<UsersFallback />}>
      <UsersContent searchParams={props.searchParams} />
    </Suspense>
  )
}
