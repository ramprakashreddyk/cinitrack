export function SkeletonBox({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-white/10 bg-white/6 backdrop-blur-md ${className}`}
    />
  );
}

export function HomeSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-48 rounded-lg" />
        <SkeletonBox className="h-8 w-28 rounded-full" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} className="h-8 w-20 shrink-0 rounded-full" />
        ))}
      </div>
      <SkeletonBox className="h-60 w-full rounded-3xl" />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBox key={i} className="h-14 rounded-xl" />
        ))}
      </div>
      <div className="space-y-3">
        <SkeletonBox className="h-6 w-40 rounded-lg" />
        <div className="flex gap-3 overflow-hidden sm:grid sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBox
              key={i}
              className="aspect-2/3 w-36 shrink-0 rounded-2xl sm:w-auto"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PosterGridSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-40 rounded-lg" />
        <SkeletonBox className="h-8 w-32 rounded-full" />
      </div>
      <SkeletonBox className="h-14 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonBox key={i} className="aspect-3/5 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function MovieDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-28 rounded-full" />
        <SkeletonBox className="h-8 w-36 rounded-full" />
      </div>
      <div className="flex flex-col items-center space-y-4 rounded-3xl border border-white/10 bg-white/4 p-8">
        <SkeletonBox className="h-52 w-36 rounded-2xl sm:h-64 sm:w-44" />
        <SkeletonBox className="h-8 w-56 rounded-lg" />
        <SkeletonBox className="h-4 w-40 rounded-lg" />
        <SkeletonBox className="h-9 w-36 rounded-full" />
      </div>
      <SkeletonBox className="h-12 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBox key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function TicketListSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-52 rounded-lg" />
        <SkeletonBox className="h-10 w-40 rounded-xl" />
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonBox key={i} className="h-28 w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-56 rounded-lg" />
        <SkeletonBox className="h-8 w-28 rounded-full" />
      </div>
      <SkeletonBox className="h-14 w-full rounded-2xl" />
      <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
        <SkeletonBox className="h-40 rounded-2xl" />
        <SkeletonBox className="h-48 rounded-2xl" />
        <SkeletonBox className="h-40 rounded-2xl" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function RecapSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SkeletonBox className="h-8 w-44 rounded-lg" />
        <SkeletonBox className="h-8 w-32 rounded-full" />
      </div>
      <SkeletonBox className="h-40 w-full rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBox key={i} className="h-32 rounded-3xl" />
        ))}
      </div>
      <SkeletonBox className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export function EntityGridSkeleton() {
  return (
    <div className="space-y-5">
      <SkeletonBox className="h-8 w-56 rounded-lg" />
      <SkeletonBox className="h-10 w-full max-w-md rounded-xl" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <SkeletonBox key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
