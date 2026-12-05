'use client'

import { ReactNode, useState } from 'react'
import { SegmentedControl } from '../controls/SegmentedControl'
import { useLocale, useTranslations } from 'next-intl'
import { useConcerts } from '@/hooks/concerts/useConcerts'
import { Concert } from '@/types/types'
import { useBands } from '@/hooks/bands/useBands'
import { useLocations } from '@/hooks/locations/useLocations'
import { ConcertItem } from '../concerts/ConcertItem'
import { BandItem } from '../bands/BandItem'
import { LocationItem } from '../locations/LocationItem'
import { Tables } from '@/types/supabase'
import { UserItem } from '../shared/UserItem'
import { getRelativeTime } from '@/lib/relativeTime'
import Link from 'next/link'

export function RecentlyAdded({ concerts: initialConcerts }: { concerts: Concert[] }) {
  const [type, setType] = useState<'concerts' | 'bands' | 'locations'>('concerts')
  const { data: concerts } = useConcerts({
    placeholderData: { data: initialConcerts, count: null },
    enabled: type === 'concerts',
    sort: { sort_by: 'created_at', sort_asc: false },
    size: 5,
  })
  const { data: bands } = useBands({
    enabled: type === 'bands',
    sort: { sort_by: 'created_at', sort_asc: false },
    size: 5,
  })
  const { data: locations } = useLocations({
    enabled: type === 'locations',
    sort: { sort_by: 'created_at', sort_asc: false },
    size: 5,
  })
  const t = useTranslations('HomePage')

  return (
    <section className="mt-6 md:mt-8">
      <h2>{t('recentlyAdded')}</h2>
      <SegmentedControl
        options={[
          { value: 'concerts', label: t('concerts') },
          { value: 'bands', label: t('bands') },
          { value: 'locations', label: t('locations') },
        ]}
        value={type}
        onValueChange={setType as (value: string) => void}
        className="mb-4"
      />
      <div className="space-y-2">
        {type === 'concerts' &&
          concerts?.data.map(concert => (
            <RecentlyAddedItem
              creator={concert.creator}
              createdAt={concert.created_at}
              key={concert.id}
            >
              <ConcertItem concert={concert} />
            </RecentlyAddedItem>
          ))}
        {type === 'bands' &&
          bands?.data.map(band => (
            <RecentlyAddedItem creator={band.creator} createdAt={band.created_at} key={band.id}>
              <BandItem key={band.id} band={band} />
            </RecentlyAddedItem>
          ))}
        {type === 'locations' &&
          locations?.data.map(location => (
            <RecentlyAddedItem
              creator={location.creator}
              createdAt={location.created_at}
              key={location.id}
            >
              <LocationItem key={location.id} location={location} />
            </RecentlyAddedItem>
          ))}
      </div>
    </section>
  )
}

function RecentlyAddedItem({
  children,
  creator,
  createdAt,
}: {
  children: ReactNode
  creator?: Tables<'profiles'> | null
  createdAt: string | null
}) {
  const t = useTranslations('HomePage')
  const locale = useLocale()

  return (
    <div className="rounded-lg bg-slate-800 p-2">
      <div className="flex items-center justify-between px-2 pt-2 mb-1">
        {creator && (
          <div className="flex items-center">
            <Link href={`/profile/${creator.username}`} className="group">
              <UserItem user={creator} size="sm" />
            </Link>
            <div className="text-sm text-slate-300">{t('added')}</div>
          </div>
        )}
        {createdAt && (
          <div className="text-sm text-slate-300">{getRelativeTime(createdAt, locale)}</div>
        )}
      </div>
      {children}
    </div>
  )
}
