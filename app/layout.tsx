import { Footer } from '@/components/layout/Footer'
import { NavBar } from '@/components/layout/NavBar'
import { Navigation } from '@/components/layout/Navigation'
import { ModalProvider } from '@/components/shared/ModalProvider'
import { Metadata, Viewport } from 'next'
import { Albert_Sans, Fira_Code } from 'next/font/google'
import { ReactNode, Suspense } from 'react'
import { QueryProvider } from '../components/helpers/QueryProvider'
import { Analytics } from '@vercel/analytics/next'
import '../styles/globals.css'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'
import { NextIntlClientProvider } from 'next-intl'
import { Toaster } from 'react-hot-toast'
import resolveConfig from 'tailwindcss/resolveConfig'
import { content, theme } from '../tailwind.config'
import { AlertCircleIcon, CheckCircleIcon } from 'lucide-react'
import { DialogPolyfillLoader } from '@/components/helpers/DialogPolyfillLoader'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { LocaleDocumentLanguage } from '@/components/layout/LocaleDocumentLanguage'

const localeScript =
  "(function(){try{var m=document.cookie.match(/(?:^|; )locale=([^;]*)/);var l=m?decodeURIComponent(m[1]).slice(0,2):'';if(l!=='en'&&l!=='de'){l=(navigator.languages||[]).map(function(v){return v.slice(0,2)}).find(function(v){return v==='en'||v==='de'})||'en'}document.documentElement.lang=l+'-CH'}catch(e){}})()"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('RootLayout')
  return {
    title: t('title'),
    description: t('description'),
    metadataBase: new URL('https://dissonic.ch'),
    applicationName: 'Dissonic',
    manifest: '/manifest.json',
    appleWebApp: {
      title: 'Dissonic',
      statusBarStyle: 'default',
    },
    icons: {
      icon: [
        { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: '/favicon/apple-touch-icon.png',
      other: [{ rel: 'mask-icon', url: '/favicon/safari-pinned-tab.svg', color: '#1f282e' }],
    },
    openGraph: {
      images: [{ url: '/og.jpg' }],
    },
  }
}

export const viewport: Viewport = {
  themeColor: '#1f282e',
  interactiveWidget: 'resizes-content',
}

const albertSans = Albert_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-albert-sans',
})

const firaCode = Fira_Code({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fira-code',
})

async function LocalizedApplication({ children }: { children: ReactNode }) {
  const locale = await getLocale()
  const messages = await getMessages()
  const fullConfig = resolveConfig({ content, theme })

  return (
    <QueryProvider>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <LocaleDocumentLanguage />
        <NuqsAdapter>
          <NavBar />
          <div className="md:flex">
            <Navigation />
            {children}
          </div>
          <Footer />
          <Suspense>
            <ModalProvider />
          </Suspense>
          <Toaster
            toastOptions={{
              style: {
                background: fullConfig.theme.colors.slate['900'],
                color: fullConfig.theme.colors.white,
              },
              success: {
                icon: <CheckCircleIcon className="size-icon flex-none text-venom" />,
                duration: 5000,
              },
              error: {
                icon: <AlertCircleIcon className="size-icon flex-none text-red" />,
                duration: 10000,
              },
            }}
          />
        </NuqsAdapter>
      </NextIntlClientProvider>
    </QueryProvider>
  )
}

function LocaleLoadingFallback() {
  return (
    <div aria-hidden="true" className="flex min-h-screen flex-col">
      <div className="h-16 animate-pulse bg-slate-800" />
      <div className="flex flex-1 md:gap-4">
        <div className="hidden w-56 animate-pulse bg-slate-800/50 md:block" />
        <main className="container flex-1 py-6">
          <div className="mb-6 h-8 w-48 animate-pulse rounded bg-slate-700" />
          <div className="h-64 animate-pulse rounded-lg bg-slate-800" />
        </main>
      </div>
      <div className="h-16 animate-pulse bg-slate-900" />
    </div>
  )
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-CH"
      suppressHydrationWarning
      className={`${albertSans.variable} ${firaCode.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-slate-850 text-white">
        <Suspense fallback={<LocaleLoadingFallback />}>
          <LocalizedApplication>
            {process.env.NODE_ENV === 'production' && <Analytics />}
            <DialogPolyfillLoader />
            {children}
          </LocalizedApplication>
        </Suspense>
      </body>
    </html>
  )
}
