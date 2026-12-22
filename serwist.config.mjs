import { serwist } from '@serwist/next/config'

export default serwist({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  precachePrerendered: false,
  globPatterns: [
    '.next/static/**/*.{js,css,woff,woff2}',
    'public/favicon/*.{png,svg,ico}',
    'public/offline.htm',
  ],
})
