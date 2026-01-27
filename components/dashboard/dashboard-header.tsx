'use client';

import { BookOpen, LogOut, Settings, Compass, Users, Menu, X, BarChart3 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { useState } from 'react';

interface DashboardHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-bold text-xl gradient-text hidden sm:inline">StudyStream</span>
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
            <Link
              href="/analytics"
              className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden glass-button p-2 text-foreground/60 hover:text-foreground"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="hidden md:flex items-center gap-3">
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

            <div className="hidden md:flex items-center gap-2">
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

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 py-4 space-y-2 animate-fade-in">
            <Link
              href="/feed"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors"
            >
              <Users className="w-5 h-5 text-primary" />
              <span className="font-medium">Feed</span>
            </Link>
            <Link
              href="/discover"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors"
            >
              <Compass className="w-5 h-5 text-primary" />
              <span className="font-medium">Discover</span>
            </Link>
            <Link
              href="/analytics"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors"
            >
              <BarChart3 className="w-5 h-5 text-primary" />
              <span className="font-medium">Analytics</span>
            </Link>
            <Link
              href="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5 text-primary" />
              <span className="font-medium">Settings</span>
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                signOut({ callbackUrl: '/' });
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors text-left"
            >
              <LogOut className="w-5 h-5 text-red-500" />
              <span className="font-medium">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
