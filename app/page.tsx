import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Sparkles, Brain, Trophy, Zap, Clock, Target } from 'lucide-react';

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-3 glass-card px-6 py-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Powered by Claude AI</span>
            </div>

            <h1 className="text-6xl md:text-7xl font-bold leading-tight">
              Study Smarter,
              <span className="gradient-text block">Not Harder</span>
            </h1>

            <p className="text-xl md:text-2xl text-foreground/70 max-w-3xl mx-auto">
              Transform any PDF or ebook into AI-generated summaries, insights, and quizzes.
              Your personal study companion powered by advanced AI.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                href="/auth/signin"
                className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold text-lg"
              >
                Get Started Free
              </Link>
              <Link
                href="#features"
                className="glass-button text-foreground font-semibold text-lg"
              >
                Learn More
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-12 max-w-3xl mx-auto">
              <div className="glass-card p-6">
                <div className="text-3xl font-bold gradient-text">70%</div>
                <div className="text-sm text-foreground/60 mt-2">Time Saved</div>
              </div>
              <div className="glass-card p-6">
                <div className="text-3xl font-bold gradient-text">AI</div>
                <div className="text-sm text-foreground/60 mt-2">Powered</div>
              </div>
              <div className="glass-card p-6">
                <div className="text-3xl font-bold gradient-text">3+</div>
                <div className="text-sm text-foreground/60 mt-2">File Formats</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              Everything You Need to
              <span className="gradient-text block">Excel in Your Studies</span>
            </h2>
            <p className="text-xl text-foreground/60 max-w-2xl mx-auto">
              Choose what you need - summaries, insights, takeaways, or quizzes. All generated instantly.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Smart Summaries</h3>
              <p className="text-foreground/70">
                Get SparkNotes-style summaries that capture all key points in 10-20% of the original length.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Key Insights</h3>
              <p className="text-foreground/70">
                Extract the most important concepts and ideas with detailed explanations and context.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Main Takeaways</h3>
              <p className="text-foreground/70">
                Get actionable conclusions and practical applications you should remember.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Auto-Generated Quizzes</h3>
              <p className="text-foreground/70">
                Test your knowledge with AI-generated multiple choice and true/false questions.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Instant Processing</h3>
              <p className="text-foreground/70">
                Upload your document and get results in seconds. No more hours of manual note-taking.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="glass-card p-8 space-y-4 hover:shadow-2xl transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">Customizable Output</h3>
              <p className="text-foreground/70">
                Choose exactly what content types you need with our flexible checkbox selector.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              Simple <span className="gradient-text">3-Step Process</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-glass-400 text-white text-2xl font-bold flex items-center justify-center mx-auto">
                1
              </div>
              <h3 className="text-2xl font-bold">Upload</h3>
              <p className="text-foreground/70">
                Drag and drop your PDF, EPUB, or DOCX file into StudyStream.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-glass-400 text-white text-2xl font-bold flex items-center justify-center mx-auto">
                2
              </div>
              <h3 className="text-2xl font-bold">Select</h3>
              <p className="text-foreground/70">
                Choose which content types you want - summaries, insights, quizzes, or all.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-glass-400 text-white text-2xl font-bold flex items-center justify-center mx-auto">
                3
              </div>
              <h3 className="text-2xl font-bold">Study</h3>
              <p className="text-foreground/70">
                Review your AI-generated materials and ace your exams with confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="glass-card p-12 text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold">
              Ready to Transform Your <span className="gradient-text">Study Routine?</span>
            </h2>
            <p className="text-xl text-foreground/70">
              Join students worldwide who are learning smarter with AI-powered study tools.
            </p>
            <Link
              href="/auth/signin"
              className="inline-block glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold text-lg"
            >
              Start Studying Smarter
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10">
        <div className="container mx-auto max-w-6xl text-center text-foreground/50">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-primary" />
            <span className="font-bold gradient-text">StudyStream</span>
          </div>
          <p className="text-sm">
            © 2026 StudyStream. All rights reserved. Powered by Claude AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
