import { StatusBanner } from '@/components/forms/StatusBanner'
import { LogInIcon } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

async function ErrorDetails(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams
  return (
    <>
      <h1>Authentication error: {searchParams.error}</h1>
      {typeof searchParams.error_description === 'string' && (
        <StatusBanner statusType="error" message={searchParams.error_description} />
      )}
      <br />
      <Link href="/login" className="btn btn-tertiary">
        <LogInIcon className="size-icon" />
        Go to login
      </Link>
    </>
  )
}

export default function CallbackError(props: { searchParams: SearchParams }) {
  return (
    <main className="container">
      <blockquote className="text-slate-300">
        «The answer is just no» ~ <cite>Fleshgod Apocalypse</cite>
      </blockquote>
      <Suspense fallback={<div className="my-4 h-10 w-64 animate-pulse rounded bg-slate-700" />}>
        <ErrorDetails searchParams={props.searchParams} />
      </Suspense>
    </main>
  )
}
