import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { DiscoverContent } from '@/components/discover/discover-content';

export default async function DiscoverPage() {
  const session = await auth();

  if (!session) {
    redirect('/');
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold">🔍 Discover Content</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto max-w-7xl px-4 py-8">
        <DiscoverContent />
      </main>
    </div>
  );
}
