import { ContributionGroup } from '@/components/contributions/ContributionGroup'
import { LoadMoreButton } from '@/components/contributions/LoadMoreButton'
import { Tooltip } from '@/components/shared/Tooltip'
import { getMediumDate } from '@/lib/date'
import { Tables } from '@/types/supabase'
import { createClient } from '@/utils/supabase/server'
import { InfoIcon } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { Temporal } from 'temporal-polyfill'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
    .from('contributions')
    .select('*', { count: 'estimated' })
    .order('timestamp', { ascending: false })
    .eq('user_id', profile.id)
    .limit(searchParams.size ? parseInt(searchParams.size) : 50)

  if (error) {
    throw error
  }

  const { count: addedConcertsCount } = await supabase
    .from('contributions')
    .select('*', { count: 'estimated', head: true })
    .eq('user_id', profile.id)
    .eq('resource_type', 'concerts')
    .eq('operation', 'INSERT')

  const { count: addedBandsCount } = await supabase
    .from('contributions')
    .select('*', { count: 'estimated', head: true })
    .eq('user_id', profile.id)
    .eq('resource_type', 'bands')
    .eq('operation', 'INSERT')

  const { count: addedLocationsCount } = await supabase
    .from('contributions')
    .select('*', { count: 'estimated', head: true })
    .eq('user_id', profile.id)
    .eq('resource_type', 'locations')
    .eq('operation', 'INSERT')

  return {
    contributions: data,
    contributionsCount: count,
    addedConcertsCount,
    addedBandsCount,
    addedLocationsCount,
  }
}

export default async function ContributionsPage(props: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ size?: string }>
}) {
  const { username } = await props.params
  const searchParams = await props.searchParams
  const {
    contributions,
    contributionsCount,
    addedConcertsCount,
    addedBandsCount,
    addedLocationsCount,
  } = await fetchData({
    username: decodeURIComponent(username),
    searchParams,
  })
  const locale = await getLocale()
  const t = await getTranslations('ContributionsPage')
  const groupedContributions = groupByDateAndTime(contributions)

  function groupByDateAndTime(items: Tables<'contributions'>[]) {
    type DateGroup<T> = { date: Temporal.PlainDate; items: T[] }
    type TimeGroup<T> = {
      time: Temporal.PlainTime
      userId: string | null
      resourceType: string
      resourceId: number | null
      items: T[]
    }

    return items.reduce<DateGroup<TimeGroup<Tables<'contributions'>>>[]>((acc, item) => {
      const zonedTimestamp = Temporal.Instant.from(item.timestamp).toZonedDateTimeISO('UTC')
      const date = zonedTimestamp.toPlainDate()
      const time = zonedTimestamp.toPlainTime()
      const userId = item.user_id?.[0] ?? null
      const resourceType = item.resource_type
      const resourceId = item.resource_id

      let dateGroup = acc.find(group => group.date.equals(date))
      if (!dateGroup) {
        dateGroup = { date, items: [] }
        acc.push(dateGroup)
      }

      let timeGroup = dateGroup.items.find(
        group =>
          group.time.equals(time) &&
          group.userId === userId &&
          group.resourceId === resourceId &&
          group.resourceType === resourceType
      )
      if (!timeGroup) {
        timeGroup = { time, userId, resourceId, resourceType, items: [] }
        dateGroup.items.push(timeGroup)
      }

      timeGroup.items.push(item)
      return acc
    }, [])
  }

  return (
    <section className="grid gap-6">
      {contributions.length === 0 && <p className="mb-4 text-slate-300">{t('noEntriesFound')}</p>}
      {!!contributionsCount && (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <li className="rounded-lg bg-slate-800 p-4">
            <div className="h2 mb-0 inline-flex items-center gap-2">
              {contributionsCount}
              <Tooltip content={t('contributionsHint')}>
                <InfoIcon className="size-icon text-sm" />
              </Tooltip>
            </div>
            <span className="text-sm">
              {t('contributionsTotal', { count: contributionsCount })}
            </span>
          </li>
          {!!addedConcertsCount && (
            <li className="rounded-lg bg-slate-800 p-4">
              <div className="h2 mb-0">{addedConcertsCount}</div>
              <span className="text-sm">{t('concertsAdded', { count: addedConcertsCount })}</span>
            </li>
          )}
          {!!addedBandsCount && (
            <li className="rounded-lg bg-slate-800 p-4">
              <div className="h2 mb-0">{addedBandsCount}</div>
              <span className="text-sm">{t('bandsAdded', { count: addedBandsCount })}</span>
            </li>
          )}
          {!!addedLocationsCount && (
            <li className="rounded-lg bg-slate-800 p-4">
              <div className="h2 mb-0">{addedLocationsCount}</div>
              <span className="text-sm">{t('locationsAdded', { count: addedLocationsCount })}</span>
            </li>
          )}
        </ul>
      )}
      {groupedContributions.map(dateGroup => (
        <section key={dateGroup.date.toString()}>
          <h2 className="section-headline">{getMediumDate(dateGroup.date, locale)}</h2>
          <ul className="grid gap-2">
            {dateGroup.items.map(timeGroup => (
              <ContributionGroup key={timeGroup.time.toString()} timeGroup={timeGroup} />
            ))}
          </ul>
        </section>
      ))}
      {contributions.length !== contributionsCount && <LoadMoreButton shallow={false} />}
    </section>
  )
}
