'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ProfileStat } from '@/app/users/page'
import { getRelativeTime } from '@/lib/relativeTime'
import { CrownIcon, UserIcon } from 'lucide-react'
import { getAssetUrl } from '@/lib/getAssetUrl'
import { useLocale, useTranslations } from 'next-intl'
import clsx from 'clsx'
import useMediaQuery from '@/hooks/helpers/useMediaQuery'
import { useEffect, useRef } from 'react'

type UserItemProps = {
  profileStat: ProfileStat
  index: number
}

export const UserItem = ({ profileStat, index }: UserItemProps) => {
  const t = useTranslations('UserItem')
  const locale = useLocale()
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const videoRef = useRef<HTMLVideoElement>(null)
  const avatarUrl = getAssetUrl('avatars', profileStat.avatar_path, profileStat.updated_at)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.load()
    if (!prefersReducedMotion) {
      video.play().catch(console.error)
    } else {
      video.pause()
    }
  }, [prefersReducedMotion, avatarUrl])

  return (
    <Link href={`/users/${encodeURIComponent(profileStat.username!)}`} className="block">
      <div className="relative grid aspect-square place-content-center rounded-full bg-blue">
        {avatarUrl ? (
          profileStat.avatar_path?.split('.').pop() === 'mp4' ? (
            <video
              ref={videoRef}
              playsInline
              muted
              loop
              className="absolute inset-0 size-full rounded-full object-cover"
            >
              <source src={avatarUrl} type="video/mp4" />
            </video>
          ) : (
            <Image
              src={avatarUrl}
              alt={`${profileStat.username}'s Avatar`}
              sizes="300px"
              fill
              unoptimized
              className="rounded-full object-cover"
            />
          )
        ) : (
          <UserIcon className="size-12 text-slate-850 md:size-16" />
        )}
        <div className="absolute right-1 top-1 grid size-6 place-content-center rounded-full bg-slate-850 text-sm md:right-2 md:top-2">
          {index === 0 && (
            <CrownIcon className="absolute -top-3 left-1/2 size-icon -translate-x-1/2 fill-yellow stroke-yellow" />
          )}
          {index + 1}
        </div>
      </div>
      <div className="mt-2 grid">
        <div className="line-clamp-1 inline-flex items-center gap-x-1">
          <h3 className="mb-0 truncate text-base">{profileStat.username}</h3>
          {profileStat.role && (
            <span
              className={clsx(
                'rounded-md px-1 text-sm font-bold text-slate-850',
                profileStat.role === 'developer'
                  ? 'bg-gradient-to-r from-blue to-venom'
                  : 'bg-slate-300'
              )}
            >
              {t(profileStat.role)}
            </span>
          )}
        </div>
        <div className="text-sm text-slate-300">
          {t('nConcerts', { count: profileStat.concert_count ?? 0 })}
          <br />
          {t('nBands', { count: profileStat.band_count ?? 0 })}
          <br />
          {profileStat.created_at && <span>{getRelativeTime(profileStat.created_at, locale)}</span>}
        </div>
      </div>
    </Link>
  )
}
