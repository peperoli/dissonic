'use client'

import { Concert, Profile, SpotifyArtist } from '../../types/types'
import { useSession } from '../../hooks/auth/useSession'
import clsx from 'clsx'
import { UserItem } from '../shared/UserItem'
import { Fragment } from 'react'
import { CalendarIcon, ImagePlayIcon, MessageCircleIcon } from 'lucide-react'
import { useSpotifyArtist } from '@/hooks/spotify/useSpotifyArtist'
import Image from 'next/image'
import Link from 'next/link'
import { ConcertDate } from './ConcertDate'
import { Temporal } from 'temporal-polyfill'
import useMediaQuery from '@/hooks/helpers/useMediaQuery'

export function ConcertCard({
  concert,
  profiles,
  orientation = 'horizontal',
  nested,
}: {
  concert: Concert
  profiles: Profile[] | undefined
  orientation?: 'horizontal' | 'vertical'
  nested?: boolean
}) {
  const fans = profiles?.filter(profile =>
    concert.bands_seen?.some(bandSeen => bandSeen?.user_id === profile.id)
  )
  const { data: session } = useSession()
  const { data: spotifyArtist } = useSpotifyArtist(concert.bands[0]?.spotify_artist_id, {
    enabled: !concert.bands[0]?.spotify_artist_images,
  })
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const bandsSeen = concert.bands_seen?.filter(item => item?.user_id === session?.user.id)
  const picture =
    (concert.bands[0]?.spotify_artist_images as SpotifyArtist['images'])?.[
      orientation === 'horizontal' ? 2 : 1
    ] || spotifyArtist?.images?.[orientation === 'horizontal' ? 2 : 1]
  const dateStart = Temporal.PlainDate.from(concert.date_start)
  const dateEnd = concert.date_end ? Temporal.PlainDate.from(concert.date_end) : null
  const visibleFansCount = isDesktop && orientation === 'horizontal' ? 5 : 3

  return (
    <Link
      href={`/concerts/${concert.id}`}
      className={clsx(
        'group flex gap-2 rounded-2xl',
        orientation === 'horizontal' ? 'flex-row p-4' : 'flex-col p-3',
        nested ? 'bg-slate-750' : 'bg-slate-800'
      )}
    >
      <div
        className={clsx(
          'relative grid flex-none place-content-center rounded-lg bg-slate-700',
          orientation === 'horizontal' ? 'size-22' : 'size-[calc((100vw-7rem)/2)] max-w-48 max-h-48'
        )}
      >
        {picture ? (
          <Image
            src={picture.url}
            alt={concert.bands[0].name}
            fill
            unoptimized
            className="rounded-lg object-cover"
          />
        ) : (
          <CalendarIcon className="size-8 text-slate-300" />
        )}
      </div>
      <div className="grid w-full content-start">
        {concert.festival_root && (
          <p className="line-clamp-1 text-sm font-bold">
            <span className="justify-self-start rounded-md bg-white px-1 text-slate-850">
              {concert.festival_root.name} {dateStart.year}
            </span>
            <span className="text-slate-300">&nbsp;&bull; {concert.location?.city}</span>
          </p>
        )}
        {concert.name && (
          <p className="truncate text-sm font-bold">
            {concert.name}
            <span className="truncate text-sm text-slate-300">
              &nbsp;&bull; {concert.location?.name}, {concert.location?.city}
            </span>
          </p>
        )}
        <p className={clsx('mb-0 truncate', orientation === 'horizontal' ? 'h2' : 'h3')}>
          {concert.bands?.map((band, index) => (
            <Fragment key={band.id}>
              {index !== 0 && <span className="text-slate-300"> &bull; </span>}
              <span
                className={clsx(
                  bandsSeen?.find(bandSeen => band.id === bandSeen?.band_id) && 'text-venom'
                )}
              >
                {band.name}
              </span>
            </Fragment>
          ))}
        </p>
        <ConcertDate dateStart={dateStart} dateEnd={dateEnd} />
        {!concert.festival_root && !concert.name && (
          <p className="truncate text-sm text-slate-300">
            {concert.location?.name}, {concert.location?.city}
          </p>
        )}
        <div className="flex w-full items-center gap-3">
          {!!fans?.length && (
            <div className="mr-auto flex items-center gap-1.5">
              <ul className="mt-1 flex items-center -space-x-1">
                {fans.slice(0, visibleFansCount).map(item => (
                  <li key={item.id} className="rounded-full shadow-md">
                    <UserItem user={item} size="sm" usernameIsHidden />
                  </li>
                ))}
              </ul>
              {fans.length > visibleFansCount && (
                <span className="text-sm text-slate-300">{fans.length}</span>
              )}
            </div>
          )}
          {!!concert.comments_count?.[0].count && (
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <MessageCircleIcon className="size-icon" />
              <span>{concert.comments_count[0].count}</span>
            </div>
          )}
          {orientation === 'horizontal' && !!concert.memories_count?.[0].count && (
            <div className="flex items-center gap-1.5 text-sm text-slate-300">
              <ImagePlayIcon className="size-icon" />
              <span>{concert.memories_count[0].count}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
