'use client'

import { useEffect } from 'react'

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return

    async function register() {
      try {
        await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })

        const legacy = await navigator.serviceWorker.getRegistration('/app/')
        const legacyWorker = legacy?.active || legacy?.waiting || legacy?.installing
        if (
          legacy?.scope === new URL('/app/', location.origin).href &&
          legacyWorker?.scriptURL === new URL('/sw.js', location.origin).href
        ) {
          await legacy.unregister()
        }
      } catch (error) {
        console.error('Service worker registration failed:', error)
      }
    }

    void register()
  }, [])

  return null
}
