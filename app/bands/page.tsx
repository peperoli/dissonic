import { getTranslations } from 'next-intl/server'
import { BandsPage } from '../../components/bands/BandsPage'
import { Metadata } from 'next'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('BandsPage')

  return {
    title: `${t('bands')} • Dissonic`,
  }
}

export default async function Page() {
  return <BandsPage />
}
