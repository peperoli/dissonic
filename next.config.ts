import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { validateEnv } from './lib/validateEnv'

validateEnv()

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = {
  reactStrictMode: true,
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [
    {
      source: '/sw.js',
      headers: [
        { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
        { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'" },
      ],
    },
  ],
  images: {
    remotePatterns: [
      // Spotify
      { protocol: 'https', hostname: 'i.scdn.co' },
      // Supabase
      { protocol: 'https', hostname: 'saehmgtoacwmofqbbaff.supabase.co' },
      // Dissonic
      { protocol: 'https', hostname: 'dissonic.ch' },
      // Bunny Storage
      { protocol: 'https', hostname: 'concert-memories.b-cdn.net' },
      { protocol: 'https', hostname: 'vz-335be0a4-28b.b-cdn.net' },
    ],
  },
  redirects: async () => {
    return [
      {
        source: '/concerts',
        has: [
          {
            type: 'cookie',
            key: 'concertsRange',
            value: 'future',
          },
        ],
        permanent: false,
        destination: '/concerts/future',
      },
      {
        source: '/concerts',
        missing: [
          {
            type: 'cookie',
            key: 'concertsRange',
            value: 'future',
          },
        ],
        permanent: false,
        destination: '/concerts/past',
      },
    ]
  },
}

export default withNextIntl(nextConfig)
