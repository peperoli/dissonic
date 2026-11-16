import clsx from 'clsx'
import { RefObject } from 'react'

export function ButtonSkeleton() {
  return (
    <div className="flex items-center justify-center gap-2 rounded-lg bg-venom px-4 py-3">
      <div className="h-4 w-24 animate-pulse rounded-md bg-slate-700" />
    </div>
  )
}

export function ConcertCardSkeleton({
  ref,
  orientation = 'horizontal',
}: {
  ref?: RefObject<HTMLDivElement | null>
  orientation?: 'horizontal' | 'vertical'
}) {
  return (
    <div
      ref={ref}
      className={clsx(
        'group flex gap-4 rounded-2xl bg-slate-800',
        orientation === 'horizontal' ? 'flex-row p-4' : 'flex-col p-3'
      )}
    >
      <div
        className={clsx(
          'grid flex-none animate-pulse place-content-center rounded-lg bg-slate-700',
          orientation === 'horizontal' ? 'size-22' : 'size-[calc((100vw-7rem)/2)] max-h-48 max-w-48'
        )}
      />
      <div className="grid content-start gap-1">
        <div className="h-5 w-full animate-pulse rounded-md bg-slate-700" />
        <div className="h-4 w-2/3 animate-pulse rounded-md bg-slate-700" />
      </div>
    </div>
  )
}
