import { Suspense } from 'react'
import LoginPage from '../../components/auth/LoginPage'
import { getTranslations } from 'next-intl/server'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export async function generateMetadata() {
  const t = await getTranslations('LoginPage')

  return {
    title:`${t('loginToTrackConcerts')} • Dissonic`,
  }
}

export default async function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  )
}
