'use client'

import { useEffect, useState } from 'react'
import { Table } from '../Table'
import { SearchField } from '../forms/SearchField'
import { Button } from '../Button'
import { Pagination, usePagination } from '../layout/Pagination'
import { useDebounce } from '../../hooks/helpers/useDebounce'
import { usePathname, useRouter } from 'next/navigation'
import { useSession } from '../../hooks/auth/useSession'
import { StatusBanner } from '../forms/StatusBanner'
import { CountryFilter } from './CountryFilter'
import { GenreFilter } from './GenreFilter'
import { BandTableRow } from './BandTableRow'
import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryState } from 'nuqs'
import { useModal } from '../shared/ModalProvider'
import { Plus, RotateCcw } from 'lucide-react'
import { SpeedDial } from '../layout/SpeedDial'
import { useLocale, useTranslations } from 'next-intl'
import { saveLastQueryState } from '@/actions/preferences'
import { useSearchBands } from '@/hooks/bands/useSearchBands'
import { AlgoliaIndex } from '@/lib/algolia'
import { BandsAndCoNav } from '../layout/BandsAndCoNav'

export function BandsPage() {
  const perPage = 25
  const [currentPage, setCurrentPage] = usePagination()
  const [selectedCountries, setSelectedCountries] = useQueryState(
    'countries',
    parseAsArrayOf(parseAsString)
  )
  const [selectedGenres, setSelectedGenres] = useQueryState(
    'genres',
    parseAsArrayOf(parseAsInteger)
  )
  const [query, setQuery] = useState('')
  const debounceQuery = useDebounce(query, 200)
  const { data: bands, isError } = useSearchBands({
    countries: selectedCountries,
    genres: selectedGenres,
    search: debounceQuery,
    page: currentPage,
    size: perPage,
  })
  const { data: session } = useSession()
  const [, setModal] = useModal()
  const { push } = useRouter()
  const pathname = usePathname()
  const t = useTranslations('BandsPage')
  const locale = useLocale()
  const queryStates = {
    countries: selectedCountries,
    genres: selectedGenres,
    page: currentPage,
  }

  useEffect(() => {
    if (selectedCountries || selectedGenres || query) {
      setCurrentPage(1)
    }
  }, [selectedCountries, selectedGenres, query])

  function resetAll() {
    push(pathname, { scroll: false })
  }

  useEffect(() => {
    saveLastQueryState('bands', queryStates)
  }, [JSON.stringify(queryStates)])

  return (
    <main className="container-fluid max-md:pt-0">
      <div className="sr-only flex justify-between md:not-sr-only md:mb-6">
        <h1 className="mb-0">{t('bands')}</h1>
        <Button
          onClick={session ? () => setModal('add-band') : () => push(`/login?redirect=${pathname}`)}
          label={t('addBand')}
          appearance="primary"
          icon={<Plus className="size-icon" />}
          className="hidden md:block"
        />
      </div>
      <BandsAndCoNav className="md:hidden" />
      <Table>
        <div className="scrollbar-hidden -mx-4 flex gap-2 overflow-x-auto px-4 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
          <SearchField
            name="searchBands"
            placeholder={t('searchBand')}
            query={query}
            setQuery={setQuery}
          />
          <CountryFilter
            indexName={AlgoliaIndex.Bands}
            facetName={`countries_facet.${locale.split('-')[0]}`}
            values={selectedCountries}
            onSubmit={setSelectedCountries}
          />
          <GenreFilter values={selectedGenres} onSubmit={setSelectedGenres} />
        </div>
        <div className="flex items-center gap-4">
          <div className="my-4 text-sm text-slate-300">
            {t('nEntries', { count: bands?.count ?? 0 })}
          </div>
          {(selectedCountries || selectedGenres) && (
            <Button
              label={t('reset')}
              onClick={resetAll}
              icon={<RotateCcw className="size-icon text-slate-300" />}
              size="small"
              appearance="tertiary"
            />
          )}
        </div>
        {isError ? (
          <StatusBanner
            statusType="error"
            message="Es ist ein Fehler aufgetreten. Bitte versuche es später erneut."
            className="container"
          />
        ) : !bands?.count ? (
          <StatusBanner statusType="info" message={t('noEntriesFound')} />
        ) : (
          bands.data.map(band => <BandTableRow key={band.id} band={band} />)
        )}
        <Pagination entriesCount={bands?.count ?? 0} perPage={perPage} />
      </Table>
      <SpeedDial />
    </main>
  )
}
