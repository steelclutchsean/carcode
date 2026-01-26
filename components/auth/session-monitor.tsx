'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function SessionMonitor() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    if (status !== 'authenticated') return;

    // Refresh session every 23 hours to keep it alive
    const refreshInterval = setInterval(
      async () => {
        try {
          await update();
          console.log('Session refreshed');
        } catch (error) {
          console.error('Failed to refresh session:', error);
        }
      },
      23 * 60 * 60 * 1000
    ); // 23 hours

    // Check for session expiry warning (6 days 23 hours - 1 hour before expiry)
    const warningInterval = setInterval(
      () => {
        if (session?.expires) {
          const expiresAt = new Date(session.expires).getTime();
          const now = Date.now();
          const timeUntilExpiry = expiresAt - now;

          // Show warning 1 hour before expiry
          if (timeUntilExpiry < 60 * 60 * 1000 && timeUntilExpiry > 0) {
            setShowWarning(true);
          }

          // Session expired
          if (timeUntilExpiry <= 0) {
            router.push('/auth/signin');
          }
        }
      },
      5 * 60 * 1000
    ); // Check every 5 minutes

    return () => {
      clearInterval(refreshInterval);
      clearInterval(warningInterval);
    };
  }, [status, session, update, router]);

  const handleRefreshSession = async () => {
    try {
      await update();
      setShowWarning(false);
    } catch (error) {
      console.error('Failed to refresh session:', error);
      router.push('/auth/signin');
    }
  };

  if (!showWarning) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <div className="glass-card p-4 border border-amber-500/50">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
            <svg
              className="w-5 h-5 text-amber-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-amber-400 mb-1">Session Expiring Soon</h3>
            <p className="text-sm text-foreground/80 mb-3">
              Your session will expire in less than 1 hour. Click below to stay signed in.
            </p>
            <button
              onClick={handleRefreshSession}
              className="glass-button px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary font-medium text-sm transition-colors w-full"
            >
              Stay Signed In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
