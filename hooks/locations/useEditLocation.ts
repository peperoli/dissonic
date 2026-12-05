import { useMutation, useQueryClient } from '@tanstack/react-query'
import supabase from '@/utils/supabase/client'
import { useQueryState } from 'nuqs'
import toast from 'react-hot-toast'
import { useTranslations } from 'next-intl'
import { editLocationRecord } from '@/actions/algolia'
import { LocationFields } from '@/components/locations/Form'
import { parseCoordinates } from '@/lib/parseCoordinates'

const editLocation = async (formData: LocationFields) => {
  const locationId = formData.id
  const coordinates = parseCoordinates(formData)

  if (!locationId) {
    throw new Error('Location ID is required')
  }

  const imagePath =
    formData.imageFile instanceof File
      ? `locations/${locationId}.${formData.imageFile?.name.split('.').at(-1)}`
      : formData.image

  if (formData.imageFile instanceof File && imagePath) {
    const { error: imageError } = await supabase.storage
      .from('ressources')
      .upload(imagePath, formData.imageFile, { upsert: true })

    if (imageError) {
      throw imageError
    }
  } else if (formData.imageFile === null && imagePath) {
    const { error: imageError } = await supabase.storage.from('ressources').remove([imagePath])

    if (imageError) {
      throw imageError
    }
  }

  const { data: newLocation, error } = await supabase
    .from('locations')
    .update({
      name: formData.name,
      street: formData.street,
      zip_code: formData.zip_code,
      city: formData.city,
      country_iso2: formData.country.id,
      alt_names: formData.alt_names,
      website: formData.website,
      latitude: coordinates?.latitude ?? null,
      longitude: coordinates?.longitude ?? null,
      image: imagePath,
    })
    .eq('id', locationId)
    .select('*')
    .single()

  if (error) {
    throw error
  }

  await Promise.all([editLocationRecord(`locations-${locationId}`, newLocation)])

  return { locationId }
}

export const useEditLocation = () => {
  const queryClient = useQueryClient()
  const [, setModal] = useQueryState('modal', { history: 'push' })
  const t = useTranslations('useEditLocation')

  return useMutation({
    mutationFn: editLocation,
    onError: error => {
      console.error(error)
      toast.error(error.message)
    },
    onSuccess: ({ locationId }) => {
      queryClient.invalidateQueries({ queryKey: ['location', locationId] })
      setModal(null)
      toast.success(t('locationSaved'))
    },
  })
}
