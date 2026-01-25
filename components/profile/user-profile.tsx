'use client';

import { useState, useEffect } from 'react';
import { User, Users, BookOpen, TrendingUp, Award, Calendar, Loader2, UserPlus, UserMinus } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface ProfileData {
  user: {
    id: string;
    name: string;
    username: string;
    image: string;
    bio?: string;
    points: number;
    createdAt: Date;
  };
  stats: {
    followers: number;
    following: number;
    documents: number;
    totalUpvotes: number;
    totalDownvotes: number;
  };
  isFollowing: boolean;
  isOwnProfile: boolean;
  achievements: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    points: number;
    earnedAt: Date;
  }>;
  recentDocuments: Array<{
    id: string;
    title: string;
    bookTitle?: string;
    author?: string;
    uploadedAt: Date;
    visibility: string;
    generatedContent: Array<{
      id: string;
      contentType: string;
      upvotes: number;
      downvotes: number;
      score: number;
    }>;
  }>;
}

interface UserProfileProps {
  identifier: string;
}

export function UserProfile({ identifier }: UserProfileProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, [identifier]);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/profile/${identifier}`);
      if (!response.ok) throw new Error('Failed to fetch profile');

      const data = await response.json();
      setProfile(data);
      setIsFollowing(data.isFollowing);
    } catch (error) {
      console.error('Profile fetch error:', error);
      toast({
        variant: 'error',
        title: 'Error',
        description: 'Failed to load profile',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!profile) return;

    setIsFollowLoading(true);
    try {
      const method = isFollowing ? 'DELETE' : 'POST';
      const response = await fetch(`/api/users/${profile.user.id}/follow`, {
        method,
      });

      if (!response.ok) throw new Error('Failed to follow/unfollow');

      setIsFollowing(!isFollowing);

      // Refresh profile to update follower count
      fetchProfile();

      toast({
        variant: 'success',
        title: isFollowing ? 'Unfollowed' : 'Following!',
        description: isFollowing
          ? `You unfollowed ${profile.user.name}`
          : `You are now following ${profile.user.name}`,
      });
    } catch (error) {
      console.error('Follow error:', error);
      toast({
        variant: 'error',
        title: 'Error',
        description: 'Failed to update follow status',
      });
    } finally {
      setIsFollowLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 mx-auto mb-4 text-primary animate-spin" />
        <p className="text-foreground/60">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12 glass-card p-12">
        <User className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
        <h3 className="text-xl font-bold mb-2">Profile not found</h3>
        <p className="text-foreground/60">This user does not exist</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="glass-card p-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 overflow-hidden mx-auto md:mx-0">
            {profile.user.image ? (
              <img
                src={profile.user.image}
                alt={profile.user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-16 h-16 text-primary" />
            )}
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-1">{profile.user.name}</h1>
                {profile.user.username && (
                  <p className="text-foreground/60">@{profile.user.username}</p>
                )}
              </div>

              {!profile.isOwnProfile && (
                <button
                  onClick={handleFollowToggle}
                  disabled={isFollowLoading}
                  className={`glass-button px-6 py-3 flex items-center gap-2 font-semibold ${
                    isFollowing
                      ? 'bg-red-500/20 text-red-600 hover:bg-red-500/30'
                      : 'bg-primary/20 text-primary hover:bg-primary/30'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isFollowing ? (
                    <>
                      <UserMinus className="w-4 h-4" />
                      Unfollow
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Follow
                    </>
                  )}
                </button>
              )}

              {profile.isOwnProfile && (
                <Link href="/settings" className="glass-button px-6 py-3 font-semibold">
                  Edit Profile
                </Link>
              )}
            </div>

            {/* Bio */}
            {profile.user.bio && (
              <p className="text-foreground/80 mb-4">{profile.user.bio}</p>
            )}

            {/* Stats */}
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <div className="px-4 py-2 glass-card">
                <div className="text-2xl font-bold text-primary">{profile.user.points}</div>
                <div className="text-xs text-foreground/60">Points</div>
              </div>
              <div className="px-4 py-2 glass-card">
                <div className="text-2xl font-bold">{profile.stats.followers}</div>
                <div className="text-xs text-foreground/60">Followers</div>
              </div>
              <div className="px-4 py-2 glass-card">
                <div className="text-2xl font-bold">{profile.stats.following}</div>
                <div className="text-xs text-foreground/60">Following</div>
              </div>
              <div className="px-4 py-2 glass-card">
                <div className="text-2xl font-bold">{profile.stats.documents}</div>
                <div className="text-xs text-foreground/60">Documents</div>
              </div>
              <div className="px-4 py-2 glass-card">
                <div className="text-2xl font-bold text-green-600">{profile.stats.totalUpvotes}</div>
                <div className="text-xs text-foreground/60">Upvotes</div>
              </div>
            </div>

            {/* Member Since */}
            <div className="flex items-center gap-2 text-sm text-foreground/60 mt-4 justify-center md:justify-start">
              <Calendar className="w-4 h-4" />
              <span>Member since {formatDate(new Date(profile.user.createdAt))}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      {profile.achievements.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Achievements</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {profile.achievements.map((achievement) => (
              <div key={achievement.id} className="glass-card p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold mb-1">{achievement.title}</h3>
                    <p className="text-sm text-foreground/60 mb-2">{achievement.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-foreground/50">
                        {formatDate(new Date(achievement.earnedAt))}
                      </span>
                      <span className="px-2 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold">
                        +{achievement.points} pts
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Documents */}
      {profile.recentDocuments.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Recent Documents</h2>
          </div>
          <div className="space-y-3">
            {profile.recentDocuments.map((doc) => (
              <Link
                key={doc.id}
                href={`/document/${doc.id}`}
                className="block glass-card p-4 hover:shadow-xl transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold mb-1">{doc.bookTitle || doc.title}</h3>
                    {doc.author && (
                      <p className="text-sm text-foreground/60 mb-2">by {doc.author}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {doc.generatedContent.map((content) => (
                        <div
                          key={content.id}
                          className="px-2 py-1 glass-card text-xs flex items-center gap-2"
                        >
                          <span className="capitalize">{content.contentType}</span>
                          <span
                            className={`font-bold ${
                              content.score > 0
                                ? 'text-green-600'
                                : content.score < 0
                                ? 'text-red-600'
                                : ''
                            }`}
                          >
                            {content.score > 0 ? '+' : ''}
                            {content.score}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-xs text-foreground/50 flex-shrink-0">
                    {formatDate(new Date(doc.uploadedAt))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {profile.recentDocuments.length === 0 && (
        <div className="glass-card p-12 text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
          <h3 className="text-xl font-bold mb-2">No documents yet</h3>
          <p className="text-foreground/60">
            {profile.isOwnProfile
              ? 'Upload your first document to get started!'
              : 'This user has not uploaded any public documents'}
          </p>
        </div>
      )}
    </div>
  );
}
