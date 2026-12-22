import {
  ConcertCardSkeleton,
  ActivityItemSkeleton,
  SegmentedControlSkeleton,
} from '@/components/shared/skeleton'

export default function Loading() {
  return (
    <main className="container">
      <section>
        <div className="mb-4 h-6 w-48 animate-pulse rounded bg-slate-700" />
        <SegmentedControlSkeleton />
        <div className="flex gap-3 overflow-hidden mt-4">
          {Array.from({ length: 5 }, (_, index) => (
            <ConcertCardSkeleton key={index} orientation="vertical" />
          ))}
        </div>
      </section>
      <section className="mt-6 md:mt-8">
        <div className="mb-4 h-6 w-44 animate-pulse rounded bg-slate-700" />
        <SegmentedControlSkeleton />
        <div className="grid gap-2 mt-4">
          {Array.from({ length: 3 }, (_, index) => (
            <ActivityItemSkeleton key={index} />
          ))}
        </div>
      </section>
      <section className="mt-6 md:mt-8">
        <div className="mb-4 h-6 w-40 animate-pulse rounded bg-slate-700" />
        <div className="grid gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <ConcertCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </main>
  )
}
