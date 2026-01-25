import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { SettingsForm } from '@/components/settings/settings-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Fetch user with preferences
  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id!),
  });

  if (!user) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen">
      <DashboardHeader user={session.user} />

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-6">
          {/* Back Link */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-foreground/60 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          {/* Header */}
          <div className="glass-card p-8">
            <h1 className="text-4xl font-bold mb-2">Settings</h1>
            <p className="text-foreground/60 text-lg">
              Manage your account preferences and settings
            </p>
          </div>

          {/* Settings Form */}
          <SettingsForm user={user} />
        </div>
      </main>
    </div>
  );
}
