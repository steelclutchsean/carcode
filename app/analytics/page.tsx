'use client';

import { useState, useEffect } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import {
  BarChart3,
  FileText,
  Target,
  TrendingUp,
  Trophy,
  Calendar,
  Heart,
  ThumbsUp,
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalDocuments: number;
    totalContent: number;
    totalQuizAttempts: number;
    averageQuizScore: number;
    totalFavorites: number;
    totalUpvotes: number;
  };
  recentActivity: {
    documentsLast30Days: number;
    contentLast30Days: number;
  };
  contentByType: Array<{ type: string; count: number }>;
  documentsByFileType: Array<{ type: string; count: number }>;
  popularContent: Array<{
    id: string;
    type: string;
    documentTitle: string;
    upvotes: number;
  }>;
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/auth/signin');
    }

    if (status === 'authenticated') {
      fetchAnalytics();
    }
  }, [status]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analytics');
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to load analytics');
        return;
      }

      setAnalytics(data);
    } catch (err) {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="min-h-screen">
        <DashboardHeader user={session.user} />
        <div className="container mx-auto max-w-7xl px-4 py-8">
          <div className="glass-card p-8 text-center">
            <p className="text-red-500">{error || 'Failed to load analytics'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { overview, recentActivity, contentByType, documentsByFileType, popularContent } = analytics;

  return (
    <div className="min-h-screen">
      <DashboardHeader user={session.user} />

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="glass-card p-8">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-8 h-8 text-primary" />
              <h1 className="text-4xl font-bold">Analytics Dashboard</h1>
            </div>
            <p className="text-foreground/60 text-lg">
              Track your learning progress and content insights
            </p>
          </div>

          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <span className="text-3xl font-bold text-primary">
                  {overview.totalDocuments}
                </span>
              </div>
              <h3 className="font-semibold text-lg">Total Documents</h3>
              <p className="text-sm text-foreground/60">
                {recentActivity.documentsLast30Days} added in last 30 days
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-purple-500" />
                </div>
                <span className="text-3xl font-bold text-purple-500">
                  {overview.totalContent}
                </span>
              </div>
              <h3 className="font-semibold text-lg">Generated Content</h3>
              <p className="text-sm text-foreground/60">
                {recentActivity.contentLast30Days} generated in last 30 days
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-green-500" />
                </div>
                <span className="text-3xl font-bold text-green-500">
                  {overview.averageQuizScore}%
                </span>
              </div>
              <h3 className="font-semibold text-lg">Average Quiz Score</h3>
              <p className="text-sm text-foreground/60">
                {overview.totalQuizAttempts} quiz attempts
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-yellow-500" />
                </div>
                <span className="text-3xl font-bold text-yellow-500">
                  {overview.totalFavorites}
                </span>
              </div>
              <h3 className="font-semibold text-lg">Favorites</h3>
              <p className="text-sm text-foreground/60">Documents you've saved</p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <ThumbsUp className="w-6 h-6 text-blue-500" />
                </div>
                <span className="text-3xl font-bold text-blue-500">
                  {overview.totalUpvotes}
                </span>
              </div>
              <h3 className="font-semibold text-lg">Upvotes Received</h3>
              <p className="text-sm text-foreground/60">On your public content</p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-orange-500" />
                </div>
                <span className="text-3xl font-bold text-orange-500">
                  {recentActivity.contentLast30Days}
                </span>
              </div>
              <h3 className="font-semibold text-lg">Recent Activity</h3>
              <p className="text-sm text-foreground/60">Content generated this month</p>
            </div>
          </div>

          {/* Content Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Content by Type */}
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold mb-4">Content by Type</h2>
              <div className="space-y-3">
                {contentByType.length > 0 ? (
                  contentByType.map((item) => (
                    <div key={item.type} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-primary" />
                        <span className="font-medium capitalize">{item.type}</span>
                      </div>
                      <span className="text-foreground/60">{item.count}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-foreground/60 text-center py-4">
                    No content generated yet
                  </p>
                )}
              </div>
            </div>

            {/* Documents by File Type */}
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold mb-4">Documents by File Type</h2>
              <div className="space-y-3">
                {documentsByFileType.length > 0 ? (
                  documentsByFileType.map((item) => (
                    <div key={item.type} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-purple-500" />
                        <span className="font-medium uppercase">{item.type}</span>
                      </div>
                      <span className="text-foreground/60">{item.count}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-foreground/60 text-center py-4">
                    No documents uploaded yet
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Popular Content */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold mb-4">Most Popular Content</h2>
            {popularContent.length > 0 ? (
              <div className="space-y-3">
                {popularContent.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-4 glass-card hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-primary">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{item.documentTitle}</h3>
                        <p className="text-sm text-foreground/60 capitalize">
                          {item.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary">
                      <ThumbsUp className="w-4 h-4" />
                      <span className="font-semibold">{item.upvotes}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-foreground/60 text-center py-8">
                No public content with upvotes yet. Share your content to get feedback!
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
