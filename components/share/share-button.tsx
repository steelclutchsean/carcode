'use client';

import { useState } from 'react';
import { Share2, Copy, Check, Lock, Calendar, X } from 'lucide-react';

interface ShareButtonProps {
  contentId: string;
}

export function ShareButton({ contentId }: ShareButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [password, setPassword] = useState('');
  const [expiresInDays, setExpiresInDays] = useState<number | ''>('');

  const createShareLink = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId,
          password: password || undefined,
          expiresInDays: expiresInDays || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create share link');
        return;
      }

      setShareUrl(data.link.url);
    } catch (err) {
      setError('Failed to create share link');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setShareUrl('');
    setPassword('');
    setExpiresInDays('');
    setError('');
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="glass-button p-2 hover:bg-primary/10 hover:text-primary transition-colors"
        title="Share this content"
      >
        <Share2 className="w-5 h-5" />
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-card p-6 max-w-md w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Share Content</h2>
              <button
                onClick={resetModal}
                className="glass-button p-2 hover:bg-red-500/10 hover:text-red-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!shareUrl ? (
              /* Create Link Form */
              <div className="space-y-4">
                <p className="text-foreground/60 text-sm">
                  Create a shareable link with optional password protection and expiration.
                </p>

                {/* Password */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Lock className="w-4 h-4" />
                    Password Protection (Optional)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave empty for no password"
                    className="w-full px-4 py-2 glass-card border border-white/10 focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Expiration */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Calendar className="w-4 h-4" />
                    Expires In (Optional)
                  </label>
                  <select
                    value={expiresInDays}
                    onChange={(e) =>
                      setExpiresInDays(e.target.value ? parseInt(e.target.value) : '')
                    }
                    className="w-full px-4 py-2 glass-card border border-white/10 focus:border-primary focus:outline-none"
                  >
                    <option value="">Never expires</option>
                    <option value="1">1 day</option>
                    <option value="7">7 days</option>
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                  </select>
                </div>

                {error && (
                  <p className="text-red-500 text-sm">{error}</p>
                )}

                <button
                  onClick={createShareLink}
                  disabled={loading}
                  className="w-full glass-button bg-primary/20 hover:bg-primary/30 text-primary font-semibold py-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Link...' : 'Create Share Link'}
                </button>
              </div>
            ) : (
              /* Share URL Display */
              <div className="space-y-4">
                <div className="glass-card p-4 border border-green-500/30 bg-green-500/10">
                  <p className="text-sm text-green-400 mb-2 font-medium">
                    ✓ Share link created successfully!
                  </p>
                  <p className="text-xs text-foreground/60">
                    Anyone with this link{password && ' and password'} can view your content
                    {expiresInDays && ` for ${expiresInDays} days`}.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Share URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="flex-1 px-4 py-2 glass-card border border-white/10 text-sm"
                    />
                    <button
                      onClick={copyToClipboard}
                      className="glass-button px-4 py-2 hover:bg-primary/10 hover:text-primary transition-colors flex items-center gap-2"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {password && (
                  <div className="glass-card p-3 border border-amber-500/30 bg-amber-500/10">
                    <p className="text-sm text-amber-400">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Password: <span className="font-mono">{password}</span>
                    </p>
                    <p className="text-xs text-foreground/60 mt-1">
                      Make sure to share the password separately
                    </p>
                  </div>
                )}

                <button
                  onClick={resetModal}
                  className="w-full glass-button py-2 hover:bg-white/5 transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
