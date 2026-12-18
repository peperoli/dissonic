'use client'

import { useLocale } from 'next-intl'
import { useEffect } from 'react'

export function LocaleDocumentLanguage() {
  const locale = useLocale()

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return null
}
