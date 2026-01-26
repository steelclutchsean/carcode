'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { BookOpen, Eye, Lock, User } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface SharedContent {
  content: {
    id: string;
    contentType: string;
    content: any;
    generatedAt: string;
  };
  document: {
    title: string;
    author: string | null;
  };
  creator: {
    name: string | null;
    username: string | null;
    image: string | null;
  };
  viewCount: number;
}

export default function SharePage() {
  const params = useParams();
  const slug = params.slug as string;

  const [sharedContent, setSharedContent] = useState<SharedContent | null>(null);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchContent = async (pwd?: string) => {
    try {
      setLoading(true);
      setError('');

      const url = pwd
        ? `/api/share/${slug}?password=${encodeURIComponent(pwd)}`
        : `/api/share/${slug}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        if (data.requiresPassword) {
          setRequiresPassword(true);
          setError(data.error);
        } else {
          setError(data.error || 'Failed to load shared content');
        }
        return;
      }

      setSharedContent(data);
      setRequiresPassword(false);
    } catch (err) {
      setError('Failed to load shared content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [slug]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchContent(password);
  };

  const renderContent = () => {
    if (!sharedContent) return null;

    const { content } = sharedContent;
    const contentData = content.content;

    switch (content.contentType) {
      case 'summary':
        return (
          <div className="prose prose-invert max-w-none">
            <p className="text-foreground/80 whitespace-pre-wrap">{contentData.summary}</p>
          </div>
        );

      case 'insights':
        return (
          <div className="space-y-4">
            {contentData.insights?.map((insight: string, index: number) => (
              <div key={index} className="glass-card p-4">
                <p className="text-foreground/80">{insight}</p>
              </div>
            ))}
          </div>
        );

      case 'takeaways':
        return (
          <div className="space-y-3">
            {contentData.takeaways?.map((takeaway: string, index: number) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-sm font-semibold text-primary">
                    {index + 1}
                  </span>
                </div>
                <p className="text-foreground/80 flex-1">{takeaway}</p>
              </div>
            ))}
          </div>
        );

      case 'quiz':
        return (
          <div className="space-y-6">
            {contentData.questions?.map((q: any, index: number) => (
              <div key={index} className="glass-card p-6">
                <p className="font-semibold mb-4">
                  {index + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options?.map((option: string, optIndex: number) => (
                    <div
                      key={optIndex}
                      className={`p-3 rounded-lg border ${
                        optIndex === q.correctAnswer
                          ? 'border-green-500/50 bg-green-500/10'
                          : 'border-white/10'
                      }`}
                    >
                      {option}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <p className="mt-4 text-sm text-foreground/60">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        );

      case 'bookclub':
        return (
          <div className="space-y-6">
            {contentData.discussion_points && (
              <div>
                <h3 className="text-xl font-bold mb-4">Discussion Points</h3>
                <div className="space-y-3">
                  {contentData.discussion_points.map((point: string, index: number) => (
                    <div key={index} className="glass-card p-4">
                      <p className="text-foreground/80">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {contentData.character_analysis && (
              <div>
                <h3 className="text-xl font-bold mb-4">Character Analysis</h3>
                <p className="text-foreground/80 whitespace-pre-wrap">
                  {contentData.character_analysis}
                </p>
              </div>
            )}

            {contentData.fan_theories && (
              <div>
                <h3 className="text-xl font-bold mb-4">Fan Theories & Interpretations</h3>
                <div className="space-y-4">
                  {contentData.fan_theories.map((theory: string, index: number) => (
                    <div key={index} className="glass-card p-4">
                      <p className="text-foreground/80">{theory}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return <p className="text-foreground/60">Unsupported content type</p>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card p-8 max-w-md w-full">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">
            Password Protected
          </h1>
          <p className="text-foreground/60 text-center mb-6">
            This shared content requires a password to view
          </p>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 glass-card border border-white/10 focus:border-primary focus:outline-none"
                required
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}

            <button
              type="submit"
              className="w-full glass-button bg-primary/20 hover:bg-primary/30 text-primary font-semibold py-3 transition-colors"
            >
              Unlock Content
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !sharedContent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Content Not Available</h1>
          <p className="text-foreground/60">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-white/10 glass backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary" />
              <span className="font-bold text-xl gradient-text">StudyStream</span>
            </Link>
            <div className="flex items-center gap-3 text-sm text-foreground/60">
              <Eye className="w-4 h-4" />
              <span>{sharedContent.viewCount} views</span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-6">
          {/* Document Info */}
          <div className="glass-card p-6">
            <h1 className="text-3xl font-bold mb-2">
              {sharedContent.document.title}
            </h1>
            {sharedContent.document.author && (
              <p className="text-foreground/60 mb-4">
                by {sharedContent.document.author}
              </p>
            )}

            <div className="flex items-center gap-3 pt-4 border-t border-white/10">
              {sharedContent.creator.image ? (
                <Image
                  src={sharedContent.creator.image}
                  alt={sharedContent.creator.name || 'User'}
                  width={40}
                  height={40}
                  className="rounded-full ring-2 ring-white/20"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
              )}
              <div>
                <p className="font-medium">{sharedContent.creator.name}</p>
                {sharedContent.creator.username && (
                  <p className="text-sm text-foreground/60">
                    @{sharedContent.creator.username}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Content Type Badge */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 glass-card text-sm font-medium text-primary border border-primary/30">
              {sharedContent.content.contentType.charAt(0).toUpperCase() +
                sharedContent.content.contentType.slice(1)}
            </span>
            <span className="text-sm text-foreground/60">
              Generated on{' '}
              {new Date(sharedContent.content.generatedAt).toLocaleDateString()}
            </span>
          </div>

          {/* Rendered Content */}
          <div className="glass-card p-8">{renderContent()}</div>

          {/* CTA */}
          <div className="glass-card p-6 text-center">
            <p className="text-foreground/60 mb-4">
              Want to create your own AI-powered study materials?
            </p>
            <Link
              href="/auth/signin"
              className="inline-block glass-button bg-primary/20 hover:bg-primary/30 text-primary font-semibold px-6 py-3 transition-colors"
            >
              Get Started with StudyStream
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
