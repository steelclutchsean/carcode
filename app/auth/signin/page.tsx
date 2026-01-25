import { signIn } from '@/auth';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { BookOpen, Sparkles, Brain, Trophy } from 'lucide-react';

export default async function SignInPage() {
  const session = await auth();

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-3 glass-card px-4 py-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-bold text-2xl gradient-text">StudyStream</span>
          </div>

          <h1 className="text-5xl font-bold leading-tight">
            Transform Your
            <span className="gradient-text block">Study Materials</span>
            with AI
          </h1>

          <p className="text-xl text-foreground/70 max-w-lg">
            Upload PDFs and ebooks, get instant summaries, insights, and quizzes powered by Claude AI.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="glass-card p-4 space-y-2">
              <Sparkles className="w-8 h-8 text-glass-500" />
              <h3 className="font-semibold">AI Summaries</h3>
              <p className="text-sm text-foreground/60">SparkNotes-style condensed content</p>
            </div>
            <div className="glass-card p-4 space-y-2">
              <Brain className="w-8 h-8 text-glass-500" />
              <h3 className="font-semibold">Key Insights</h3>
              <p className="text-sm text-foreground/60">Extract important concepts</p>
            </div>
            <div className="glass-card p-4 space-y-2">
              <Trophy className="w-8 h-8 text-glass-500" />
              <h3 className="font-semibold">Auto Quizzes</h3>
              <p className="text-sm text-foreground/60">Test your knowledge instantly</p>
            </div>
            <div className="glass-card p-4 space-y-2">
              <BookOpen className="w-8 h-8 text-glass-500" />
              <h3 className="font-semibold">Multi-Format</h3>
              <p className="text-sm text-foreground/60">PDF, EPUB, DOCX support</p>
            </div>
          </div>
        </div>

        {/* Right side - Sign in */}
        <div className="glass-card p-8 md:p-12 space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold">Welcome Back</h2>
            <p className="text-foreground/60">Sign in to access your study materials</p>
          </div>

          <form
            action={async () => {
              'use server';
              await signIn('google', { redirectTo: '/dashboard' });
            }}
            className="space-y-4"
          >
            <button
              type="submit"
              className="w-full glass-button flex items-center justify-center gap-3 bg-white hover:bg-white/90 text-foreground font-semibold"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>
          </form>

          <div className="pt-6 border-t border-white/20">
            <p className="text-sm text-center text-foreground/50">
              By signing in, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
