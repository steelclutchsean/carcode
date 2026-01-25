import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { SocialFeed } from '@/components/social/social-feed';

export default async function FeedPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-glass-300/5">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <SocialFeed />
      </div>
    </div>
  );
}
