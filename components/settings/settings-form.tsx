'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { User } from 'lucide-react';
import type { User as UserType } from '@/lib/db/schema';

interface SettingsFormProps {
  user: UserType;
}

const contentTypeOptions = [
  { value: 'summary', label: 'Summary', description: 'Concise overview of the document' },
  { value: 'insights', label: 'Key Insights', description: 'Important takeaways and analysis' },
  { value: 'takeaways', label: 'Action Items', description: 'Practical steps and applications' },
  { value: 'quiz', label: 'Quiz Questions', description: 'Test your knowledge' },
  { value: 'bookclub', label: 'Book Club', description: 'Discussion points, theories, and character analysis' },
];

const presets = {
  study: ['summary', 'insights', 'takeaways', 'quiz'],
  bookclub: ['summary', 'bookclub'],
  research: ['summary', 'insights', 'takeaways'],
  quick: ['summary'],
};

export function SettingsForm({ user }: SettingsFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const preferences = user.preferences || {};
  const [name, setName] = useState(user.name || '');
  const [defaultContentTypes, setDefaultContentTypes] = useState<string[]>(
    preferences.defaultContentTypes || ['summary', 'insights', 'takeaways', 'quiz']
  );
  const [theme, setTheme] = useState(preferences.theme || 'system');
  const [emailNotifications, setEmailNotifications] = useState(
    preferences.emailNotifications !== false
  );
  const [autoGenerateContent, setAutoGenerateContent] = useState(
    preferences.autoGenerateContent !== false
  );

  const handleContentTypeToggle = (type: string) => {
    setDefaultContentTypes((prev) =>
      prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type]
    );
  };

  const applyPreset = (presetName: keyof typeof presets) => {
    setDefaultContentTypes(presets[presetName]);
    toast({
      variant: 'success',
      title: 'Preset applied',
      description: `${presetName.charAt(0).toUpperCase() + presetName.slice(1)} preset has been applied.`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/user/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          preferences: {
            defaultContentTypes,
            theme,
            emailNotifications,
            autoGenerateContent,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save settings');
      }

      toast({
        variant: 'success',
        title: 'Settings saved',
        description: 'Your preferences have been updated successfully.',
      });

      router.refresh();
    } catch (error) {
      console.error('Settings save error:', error);
      toast({
        variant: 'error',
        title: 'Save failed',
        description: 'Could not save your settings. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Profile Section */}
      <div className="glass-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Profile</h2>
            <p className="text-foreground/60 text-sm">Update your personal information</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Email</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-4 py-3 glass-card border-0 opacity-50 cursor-not-allowed"
            />
            <p className="text-xs text-foreground/50 mt-1">
              Email cannot be changed after account creation
            </p>
          </div>
        </div>
      </div>

      {/* Content Generation Preferences */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-2">Content Generation</h2>
        <p className="text-foreground/60 text-sm mb-6">
          Choose which content types to generate by default
        </p>

        {/* Quick Presets */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-3">Quick Presets</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => applyPreset('study')}
              className="glass-button text-sm py-3 hover:bg-primary/10"
            >
              📚 Study Mode
            </button>
            <button
              type="button"
              onClick={() => applyPreset('bookclub')}
              className="glass-button text-sm py-3 hover:bg-primary/10"
            >
              📖 Book Club
            </button>
            <button
              type="button"
              onClick={() => applyPreset('research')}
              className="glass-button text-sm py-3 hover:bg-primary/10"
            >
              🔬 Research
            </button>
            <button
              type="button"
              onClick={() => applyPreset('quick')}
              className="glass-button text-sm py-3 hover:bg-primary/10"
            >
              ⚡ Quick Read
            </button>
          </div>
          <p className="text-xs text-foreground/50 mt-2">
            Click a preset to quickly configure content types
          </p>
        </div>

        <div className="space-y-4">
          {contentTypeOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-start gap-4 p-4 glass-card cursor-pointer hover:bg-white/5 transition-colors"
            >
              <input
                type="checkbox"
                checked={defaultContentTypes.includes(option.value)}
                onChange={() => handleContentTypeToggle(option.value)}
                className="mt-1 w-5 h-5 rounded border-white/20 text-primary focus:ring-primary/50"
              />
              <div className="flex-1">
                <div className="font-semibold">{option.label}</div>
                <div className="text-sm text-foreground/60">{option.description}</div>
              </div>
            </label>
          ))}

          <div className="pt-4 border-t border-white/10">
            <label className="flex items-center justify-between p-4 glass-card cursor-pointer hover:bg-white/5 transition-colors">
              <div>
                <div className="font-semibold">Auto-generate content</div>
                <div className="text-sm text-foreground/60">
                  Automatically generate selected content types after upload
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoGenerateContent}
                onChange={(e) => setAutoGenerateContent(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 text-primary focus:ring-primary/50"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-2">Appearance</h2>
        <p className="text-foreground/60 text-sm mb-6">Customize how StudyStream looks</p>

        <div>
          <label className="block text-sm font-semibold mb-3">Theme</label>
          <div className="grid grid-cols-3 gap-3">
            {(['light', 'dark', 'system'] as const).map((themeOption) => (
              <button
                key={themeOption}
                type="button"
                onClick={() => setTheme(themeOption)}
                className={`px-4 py-3 rounded-lg font-medium transition-all ${
                  theme === themeOption
                    ? 'bg-gradient-to-r from-primary to-glass-400 text-white'
                    : 'glass-button text-foreground/70 hover:text-foreground'
                }`}
              >
                {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
              </button>
            ))}
          </div>
          <p className="text-xs text-foreground/50 mt-2">
            Theme preferences coming soon
          </p>
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-2">Notifications</h2>
        <p className="text-foreground/60 text-sm mb-6">Manage how we communicate with you</p>

        <label className="flex items-center justify-between p-4 glass-card cursor-pointer hover:bg-white/5 transition-colors">
          <div>
            <div className="font-semibold">Email notifications</div>
            <div className="text-sm text-foreground/60">
              Receive updates about your documents and generated content
            </div>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="w-5 h-5 rounded border-white/20 text-primary focus:ring-primary/50"
          />
        </label>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
