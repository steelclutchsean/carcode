'use client';

import { BookOpen, LogOut, Settings, Compass, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

interface DashboardHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-bold text-xl gradient-text">StudyStream</span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/feed"
              className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
            >
              <Users className="w-4 h-4" />
              Feed
            </Link>
            <Link
              href="/discover"
              className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
            >
              <Compass className="w-4 h-4" />
              Discover
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {user.image && (
                <Image
                  src={user.image}
                  alt={user.name || 'User'}
                  width={32}
                  height={32}
                  className="rounded-full ring-2 ring-white/20"
                />
              )}
              <div className="hidden sm:block text-sm">
                <div className="font-medium">{user.name}</div>
                <div className="text-foreground/50 text-xs">{user.email}</div>
              </div>
            </div>

            <Link
              href="/settings"
              className="glass-button p-2 text-foreground/60 hover:text-foreground"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </Link>

            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="glass-button p-2 text-foreground/60 hover:text-foreground"
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
