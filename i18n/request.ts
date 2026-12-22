import { getRequestConfig } from 'next-intl/server'
import { cookies, headers } from 'next/headers'
import { cacheLife } from 'next/cache'

async function loadMessages(locale: string) {
  'use cache'
  cacheLife('max')

  switch (locale) {
    case 'de-CH':
      return (await import('../messages/de-CH.json')).default
    case 'en-CH':
      return (await import('../messages/en-CH.json')).default
    default:
      throw new Error(`Unsupported locale: ${locale}`)
  }
}

export default getRequestConfig(async () => {
  const headersList = await headers()
  const cookieStore = await cookies()
  const languages = ['en', 'de']
  const defaultLocale = 'en-CH'
  const languageHeader = headersList.get('Accept-Language')
  const matchingLanguage = languageHeader
    ?.split(',')
    .find(language => languages.includes(language.slice(0, 2)))
    ?.slice(0, 2)
  const localeCookie = cookieStore.get('locale')
  const locale =
    localeCookie?.value || (matchingLanguage && `${matchingLanguage}-CH`) || defaultLocale

  return {
    locale,
    messages: await loadMessages(locale),
  }
})
