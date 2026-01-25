import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsLoading() {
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
              <Skeleton className="w-8 h-8 rounded-lg" />
              <Skeleton className="w-8 h-8 rounded-lg" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-6">
          {/* Back button */}
          <Skeleton className="h-5 w-40" />

          {/* Header */}
          <div className="glass-card p-8">
            <Skeleton className="h-10 w-48 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          {/* Settings sections */}
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-8">
              <Skeleton className="h-8 w-40 mb-6" />
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          ))}

          {/* Save button */}
          <div className="flex justify-end">
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
      </main>
    </div>
  );
}
