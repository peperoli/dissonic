import { BandPage } from '../../../components/bands/BandPage'
import { cookies } from 'next/headers'
import { createClient } from '../../../utils/supabase/server'
import supabase from '../../../utils/supabase/client'
import { notFound } from 'next/navigation'
import { fetchSpotifyToken } from '@/hooks/spotify/useSpotifyToken'
import { fetchSpotifyArtist } from '@/hooks/spotify/useSpotifyArtist'
import { SpotifyArtist } from '@/types/types'
import { Metadata, ResolvingMetadata } from 'next'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata(
  props: { params: Promise<{ id: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const params = await props.params
  const band = await fetchData(params)

  try {
    const spotifyToken = await fetchSpotifyToken()
    const artistImage =
      (band.spotify_artist_images as SpotifyArtist['images'])?.[0] ||
      (await fetchSpotifyArtist(spotifyToken, band.spotify_artist_id))?.images?.[0]
    const parentImages = (await parent).openGraph?.images || []

    return {
      title: `${band.name} • Dissonic`,
      openGraph: {
        images: artistImage ? [artistImage.url] : parentImages,
      },
    }
  } catch (error) {
    console.error('Error fetching Spotify data for metadata generation:', error)
    return {
      title: `${band.name} • Dissonic`,
    }
  }
}

export async function generateStaticParams(): Promise<{ id: string }[]> {
  const { count } = await supabase.from('bands').select('*', { count: 'exact', head: true })

  const perPage = 1000
  const maxPage = count ? Math.ceil(count / perPage) : 1
  const queries = []

  for (let page = 1; page <= maxPage; page++) {
    queries.push(await supabase.from('bands').select('id').eq('is_archived', false))
  }

  const responses = await Promise.all(queries)

  if (responses.some(({ error }) => error)) {
    throw responses.find(({ error }) => error)
  }

  return responses.flatMap(response =>
    response.data ? response.data.map(band => ({ id: band.id.toString() })) : []
  )
}

async function fetchData(params: { id: string }) {
  const supabase = await createClient()
  const bandId = parseInt(params.id)

  if (Number.isNaN(bandId)) {
    notFound()
  }

  const { data, error } = await supabase
    .from('bands')
    .select(
      `*,
      genres(*),
      creator:profiles!bands_creator_id_fkey(*)`
    )
    .eq('id', bandId)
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
  const band = await fetchData(params)
  const cookieStore = await cookies()
  return (
    <BandPage initialBand={band} bandQueryState={cookieStore.get('bandsLastQueryState')?.value} />
  )
}
