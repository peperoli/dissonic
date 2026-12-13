import { getTranslations } from 'next-intl/server'
import { LocationsPage } from '../../components/locations/LocationsPage'
import { Metadata } from 'next'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('LocationsPage')

  return {
    title: `${t('locations')} • Dissonic`,
  }
}

export default async function Page() {
  return <LocationsPage />
}
