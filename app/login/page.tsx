import { Suspense } from 'react'
import LoginPage from '../../components/auth/LoginPage'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata() {
  const t = await getTranslations('LoginPage')

  return {
    title:`${t('loginToTrackConcerts')} • Dissonic`,
  }
}

export default async function Page() {
  return (
    <Suspense
      fallback={
        <main className="container-sm">
          <div className="mb-6 h-8 w-64 animate-pulse rounded bg-slate-700" />
          <div className="h-72 animate-pulse rounded-lg bg-slate-800" />
        </main>
      }
    >
      <LoginPage />
    </Suspense>
  )
}
