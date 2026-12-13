import { cookies } from 'next/headers'
import { createClient } from '../../../utils/supabase/server'
import supabase from '../../../utils/supabase/client'
import { LocationPage } from '@/components/locations/LocationPage'
import { notFound } from 'next/navigation'
import { Metadata, ResolvingMetadata } from 'next'
import { getAssetUrl } from '@/lib/getAssetUrl'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata(
  props: { params: Promise<{ id: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const params = await props.params
  const location = await fetchData(params)
  const imageUrl = location && getAssetUrl('ressources', location.image, location?.updated_at)
  const parentImages = (await parent).openGraph?.images || []

  return {
    title: `${location.name} • Dissonic`,
    openGraph: {
      images: imageUrl ? [imageUrl] : parentImages,
    },
  }
}

export async function generateStaticParams() {
  const { data: locations, error } = await supabase
    .from('locations')
    .select('id')
    .eq('is_archived', false)

  if (error) {
    throw error
  }

  return locations?.map(location => ({ id: location.id.toString() }))
}

async function fetchData(params: { id: string }) {
  const supabase = await createClient()
  const locationId = parseInt(params.id)

  if (Number.isNaN(locationId)) {
    notFound()
  }

  const { data, error } = await supabase
    .from('locations')
    .select('*, creator:profiles!locations_creator_id_fkey(*)')
    .eq('id', locationId)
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
  const location = await fetchData(params)
  const cookieStore = await cookies()
  return (
    <LocationPage
      location={location}
      locationQueryState={cookieStore.get('locationQueryState')?.value}
    />
  )
}
