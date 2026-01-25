import { UserProfile } from '@/components/profile/user-profile';

export default function ProfilePage({ params }: { params: { identifier: string } }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-glass-300/5">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <UserProfile identifier={params.identifier} />
      </div>
    </div>
  );
}
