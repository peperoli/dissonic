import { ConcertPage } from '../../../components/concerts/ConcertPage'
import { SpotifyArtist } from '../../../types/types'
import { cookies } from 'next/headers'
import { createClient } from '../../../utils/supabase/server'
import supabase from '../../../utils/supabase/client'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { getConcertName } from '@/lib/getConcertName'
import { Metadata, ResolvingMetadata } from 'next'
import { fetchSpotifyToken } from '@/hooks/spotify/useSpotifyToken'
import { fetchSpotifyArtist } from '@/hooks/spotify/useSpotifyArtist'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata(
  props: { params: Promise<{ id: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const params = await props.params
  const concert = await fetchConcert(params)
  const locale = await getLocale()
  const concertName = getConcertName(concert, locale)

  try {
    const spotifyToken = await fetchSpotifyToken()
    const artistImage =
      (concert.bands[0].spotify_artist_images as SpotifyArtist['images'])?.[0] ||
      (await fetchSpotifyArtist(spotifyToken, concert.bands[0]?.spotify_artist_id))?.images?.[0]
    const parentImages = (await parent).openGraph?.images || []

    return {
      title: `${concertName} • Dissonic`,
      openGraph: {
        images: artistImage ? [artistImage.url] : parentImages,
      },
    }
  } catch (error) {
    console.error('Error fetching Spotify data for metadata generation:', error)
    return { title: `${concertName} • Dissonic` }
  }
}
export async function generateStaticParams() {
  const { data: concerts, error } = await supabase.from('concerts_full').select('id')

  if (error) {
    throw error
  }

  return concerts?.map(concert => ({ id: concert.id?.toString() }))
}

async function fetchConcert(params: { id: string }) {
  const supabase = await createClient()
  const concertId = parseInt(params.id)

  if (Number.isNaN(concertId)) {
    notFound()
  }

  const { data, error } = await supabase
    .from('concerts')
    .select(
      `*,
      festival_root:festival_roots(id, name),
      location:locations(*),
      bands:j_concert_bands(*, ...bands(*, genres(*))),
      bands_seen:j_bands_seen(*),
      creator:profiles!concerts_creator_id_fkey(*)`
    )
    .eq('id', concertId)
    .order('item_index', { referencedTable: 'j_concert_bands', ascending: true })
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      notFound()
    }

    throw error
  }

  return data
}

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params
  const concert = await fetchConcert(params)
  const cookieStore = await cookies()
  return (
    <ConcertPage
      initialConcert={concert}
      concertQueryState={cookieStore.get('concertsLastQueryState')?.value}
    />
  )
}
