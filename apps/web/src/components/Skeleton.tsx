export const SkeletonCard = () => (
  <div className="bg-zinc-900/40 p-4 rounded-md animate-pulse">
    <div className="aspect-square bg-zinc-800 rounded-md mb-4" />
    <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
    <div className="h-3 bg-zinc-800 rounded w-1/2" />
  </div>
);

export const SkeletonGrid = ({ count = 5 }: { count?: number }) => (
  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
    {[...Array(count)].map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonSection = ({ count = 5 }: { count?: number }) => (
  <div className="space-y-4">
    <div className="h-8 bg-zinc-800 rounded w-40 animate-pulse" />
    <SkeletonGrid count={count} />
  </div>
);

export const SkeletonListItem = () => (
  <div className="flex items-center gap-4 px-4 py-3 border-b border-zinc-800 bg-zinc-900/40 animate-pulse">
    <div className="w-8 h-4 bg-zinc-800 rounded" />
    <div className="w-4 h-4 bg-zinc-800 rounded" />
    <div className="flex-1 min-w-0 space-y-2">
      <div className="h-4 bg-zinc-800 rounded w-3/4" />
      <div className="h-3 bg-zinc-800 rounded w-1/2" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 10 }: { count?: number }) => (
  <div className="rounded-lg border border-zinc-800 overflow-hidden">
    {[...Array(count)].map((_, i) => (
      <SkeletonListItem key={i} />
    ))}
  </div>
);
