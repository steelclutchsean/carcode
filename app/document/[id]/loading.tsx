import { Skeleton, ContentSkeleton } from '@/components/ui/skeleton';

export default function DocumentLoading() {
  return (
    <div className="min-h-screen">
      {/* Header skeleton */}
      <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="w-32 h-6" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="w-10 h-10 rounded-lg" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="space-y-6">
          {/* Back button */}
          <Skeleton className="h-5 w-40" />

          {/* Document info */}
          <div className="glass-card p-8">
            <div className="flex items-start gap-6">
              <Skeleton className="w-16 h-16 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-2/3" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-5 w-1/3" />
              </div>
            </div>
          </div>

          {/* Content tabs */}
          <div className="glass-card">
            <div className="border-b border-white/10 px-6">
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-32" />
                ))}
              </div>
            </div>

            <div className="p-8">
              <ContentSkeleton />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
