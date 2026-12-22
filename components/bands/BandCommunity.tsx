'use client'

import Link from 'next/link'
import { Band, Profile } from '../../types/types'
import { UserItem } from '../shared/UserItem'
import { useBandProfiles } from '@/hooks/bands/useBandProfiles'
import { useBandsSeen } from '@/hooks/bands/useBandsSeen'
import { ConcertItem } from '../concerts/ConcertItem'
import { Drawer, DrawerTitle, DrawerTrigger } from '../shared/Drawer'
import { useTranslations } from 'next-intl'
import { Temporal } from 'temporal-polyfill'

function BandUserItem({ band, profile, count }: { band: Band; profile: Profile; count: number }) {
  const { data: bandsSeen } = useBandsSeen({ userId: profile.id, bandId: band.id, bandsSize: 5 })
  const t = useTranslations('BandCommunity')
  const concerts = bandsSeen?.map(item => item.concert).filter(concert => !!concert)
  const concertsCount = concerts?.length ?? 0

  return (
    <Drawer
      trigger={
        <DrawerTrigger className="group/user-item text-left">
          <UserItem user={profile} description={t('nConcerts', { count: concertsCount })} />
        </DrawerTrigger>
      }
    >
      <DrawerTitle className="sr-only">
        {t('uHasSeenNConcertsWithX', { username: profile.username, count, band: band.name })}
      </DrawerTitle>
      <div className="flex items-center justify-between border-b border-slate-700 pb-4">
        <UserItem user={profile} description={t('nConcerts', { count: concertsCount })} />
        <Link
          href={`/users/${encodeURIComponent(profile.username)}`}
          className="btn btn-secondary btn-small"
        >
          {t('showProfile')}
        </Link>
      </div>
      <div className="relative -mb-6 overflow-y-auto pb-6 pt-4 md:pb-8">
        <ul className="grid">
          {concerts
            ?.sort((a, b) => Temporal.PlainDate.compare(b.date_start, a.date_start))
            .map(item => (
              <li key={item.id}>
                <ConcertItem concert={item} />
              </li>
            ))}
        </ul>
      </div>
    </Drawer>
  )
}

export function BandCommunity({ band }: { band: Band }) {
  const { data: bandProfiles, status: bandProfilesStatus } = useBandProfiles(band.id)
  const t = useTranslations('BandCommunity')

  if (bandProfilesStatus === 'pending') {
    return <p>{t('loading')}</p>
  }

  if (bandProfiles?.length === 0 || bandProfilesStatus === 'error') {
    return null
  }

  return (
    <section className="rounded-lg bg-slate-800 p-4 md:p-6">
      <h2>{t('fans')}</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {bandProfiles
          .filter(item => !!item.profile)
          .sort((a, b) => b.count - a.count)
          .map(item => (
            <BandUserItem
              profile={item.profile!}
              count={item.count}
              band={band}
              key={item.profile?.id}
            />
          ))}
      </div>
    </section>
  )
}
