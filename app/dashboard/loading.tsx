import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DocumentGridSkeleton } from '@/components/ui/skeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen">
      {/* Header with skeleton user */}
      <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Skeleton className="w-6 h-6 rounded" />
              <Skeleton className="w-32 h-6" />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="hidden sm:block space-y-2">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-32 h-3" />
                </div>
              </div>
              <Skeleton className="w-10 h-10 rounded-lg" />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="glass-card p-8">
            <Skeleton className="h-10 w-2/3 mb-2" />
            <Skeleton className="h-6 w-1/2" />
          </div>

          {/* Upload Section */}
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-5 w-32" />
              </div>
              <Skeleton className="w-40 h-12 rounded-xl" />
            </div>

            <DocumentGridSkeleton />
          </div>
        </div>
      </main>
    </div>
  );
}
