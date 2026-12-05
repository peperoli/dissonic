import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Band, ExtendedRes, BandFetchOptions, QueryOptions } from '@/types/types'
import { getPagination } from '@/lib/getPagination'
import supabase from '@/utils/supabase/client'

const fetchBands = async (
  options?: Omit<BandFetchOptions, 'search'>
): Promise<ExtendedRes<Band[]>> => {
  const [from, to] = getPagination(options?.page, options?.size)

  let countQuery = supabase
    .from('bands')
    .select('id, genres!inner(id)', { count: 'exact', head: true })

  if (options?.ids && options.ids.length > 0) {
    countQuery = countQuery.in('id', options.ids)
  }

  if (options?.countries && options.countries.length > 0) {
    countQuery = countQuery.overlaps('countries_iso2', options.countries)
  }

  if (options?.genres && options.genres.length > 0) {
    countQuery = countQuery.in('genres.id', options.genres)
  }

  const { count } = await countQuery

  const ROWS_PER_PAGE = 1000
  const maxPage = count ? Math.ceil(count / ROWS_PER_PAGE) : 1
  const filterQueries = []

  for (let page = 1; page <= maxPage; page++) {
    let filterQuery = supabase
      .from('bands')
      .select('id, genres!inner(id)')
      .eq('is_archived', false)
      .range((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE - 1)

    if (options?.ids && options.ids.length > 0) {
      filterQuery = filterQuery.in('id', options.ids)
    }

    if (options?.countries && options.countries.length > 0) {
      filterQuery = filterQuery.overlaps('countries_iso2', options.countries)
    }

    if (options?.genres && options.genres.length > 0) {
      filterQuery = filterQuery.in('genres.id', options.genres)
    }

    filterQueries.push(filterQuery)
  }

  const responses = await Promise.all(filterQueries)

  if (responses.some(({ error }) => error)) {
    throw responses.find(({ error }) => error)
  }

  const filteredBandIds = responses
    .map(({ data }) => data)
    .flat()
    .filter(band => band !== null)
    .map(band => band.id)

  let query = supabase
    .from('bands')
    .select('*, genres(*), creator:profiles!bands_creator_id_fkey(*)')
    .in('id', filteredBandIds)

  if (options?.sort) {
    query = query
      .not(options.sort.sort_by, 'is', null)
      .order(options.sort.sort_by, { ascending: options.sort.sort_asc })
  } else {
    query = query.order('name', { ascending: true })
  }

  if (options?.page || options?.size) {
    query = query.range(from, to)
  }

  const { data, error } = await query

  if (error) {
    throw error
  }

  return { data, count }
}

export const useBands = (options: BandFetchOptions & QueryOptions<ExtendedRes<Band[]>> = {}) => {
  const { placeholderData, enabled, ...fetchOptions } = options
  return useQuery({
    queryKey: ['bands', fetchOptions],
    queryFn: () => fetchBands(fetchOptions),
    placeholderData: previousData => keepPreviousData(previousData || placeholderData),
    enabled: enabled !== false,
  })
}
