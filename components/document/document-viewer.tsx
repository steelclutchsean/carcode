'use client';

import { useState, useEffect } from 'react';
import { FileText, Sparkles, Brain, Target, Trophy, Download, ArrowLeft, RefreshCw, Edit2, Check, X, FileDown } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatFileSize } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import type { Document, GeneratedContent } from '@/lib/db/schema';
import { QuizView } from './quiz-view';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { exportSummaryToPDF, exportInsightsToPDF, exportTakeawaysToPDF, exportQuizToPDF } from '@/lib/utils/pdf-export';
import { exportSummaryToHTML, exportInsightsToHTML, exportTakeawaysToHTML, exportQuizToHTML, downloadHTML } from '@/lib/utils/html-export';

interface DocumentViewerProps {
  document: Document;
  content: {
    summary?: GeneratedContent;
    insights?: GeneratedContent;
    takeaways?: GeneratedContent;
    quiz?: GeneratedContent;
  };
  userId: string;
}

type TabType = 'summary' | 'insights' | 'takeaways' | 'quiz';

export function DocumentViewer({ document, content, userId }: DocumentViewerProps) {
  const router = useRouter();
  // Find first available tab
  const availableTabs = Object.keys(content).filter((key) => content[key as TabType]);
  const [activeTab, setActiveTab] = useState<TabType>((availableTabs[0] as TabType) || 'summary');
  const [regeneratingType, setRegeneratingType] = useState<TabType | null>(null);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [newTitle, setNewTitle] = useState(document.title);
  const [isRenamingTitle, setIsRenamingTitle] = useState(false);

  const tabs = [
    { id: 'summary' as TabType, label: 'Summary', icon: Sparkles, available: !!content.summary },
    { id: 'insights' as TabType, label: 'Insights', icon: Brain, available: !!content.insights },
    { id: 'takeaways' as TabType, label: 'Takeaways', icon: Target, available: !!content.takeaways },
    { id: 'quiz' as TabType, label: 'Quiz', icon: Trophy, available: !!content.quiz },
  ];

  // Track document view
  useEffect(() => {
    const trackView = async () => {
      try {
        await fetch(`/api/documents/${document.id}/view`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Failed to track view:', error);
      }
    };

    trackView();
  }, [document.id]);

  const handleRenameDocument = async () => {
    if (!newTitle.trim()) {
      toast({
        variant: 'error',
        title: 'Invalid title',
        description: 'Document title cannot be empty.',
      });
      return;
    }

    setIsRenamingTitle(true);
    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to rename');
      }

      toast({
        variant: 'success',
        title: 'Document renamed',
        description: 'Your document has been successfully renamed.',
      });

      setIsEditingTitle(false);
      router.refresh();
    } catch (error) {
      console.error('Rename error:', error);
      toast({
        variant: 'error',
        title: 'Rename failed',
        description: 'Could not rename the document. Please try again.',
      });
    } finally {
      setIsRenamingTitle(false);
    }
  };

  const regenerateContent = async (type: TabType) => {
    setRegeneratingType(type);
    try {
      const response = await fetch(`/api/documents/${document.id}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: type }),
      });

      if (!response.ok) {
        throw new Error('Failed to regenerate content');
      }

      toast({
        variant: 'success',
        title: 'Content regenerated',
        description: `Your ${type} has been successfully regenerated.`,
      });

      router.refresh();
    } catch (error) {
      console.error('Regenerate error:', error);
      toast({
        variant: 'error',
        title: 'Regeneration failed',
        description: 'Could not regenerate content. Please try again.',
      });
    } finally {
      setRegeneratingType(null);
    }
  };

  const exportToPDF = (type: TabType) => {
    const contentData = content[type];
    if (!contentData) return;

    try {
      if (type === 'summary') {
        exportSummaryToPDF(document.title, (contentData.content as any).content);
      } else if (type === 'insights') {
        exportInsightsToPDF(document.title, (contentData.content as any).insights);
      } else if (type === 'takeaways') {
        exportTakeawaysToPDF(document.title, (contentData.content as any).takeaways);
      } else if (type === 'quiz') {
        exportQuizToPDF(document.title, (contentData.content as any).questions);
      }

      toast({
        variant: 'success',
        title: 'PDF exported',
        description: 'Your PDF has been downloaded successfully.',
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        variant: 'error',
        title: 'Export failed',
        description: 'Could not export to PDF. Please try again.',
      });
    }
  };

  const exportToHTML = (type: TabType) => {
    const contentData = content[type];
    if (!contentData) return;

    try {
      let html = '';
      let filename = '';

      if (type === 'summary') {
        html = exportSummaryToHTML(document.title, (contentData.content as any).content);
        filename = `${document.title}-summary.html`;
      } else if (type === 'insights') {
        html = exportInsightsToHTML(document.title, (contentData.content as any).insights);
        filename = `${document.title}-insights.html`;
      } else if (type === 'takeaways') {
        html = exportTakeawaysToHTML(document.title, (contentData.content as any).takeaways);
        filename = `${document.title}-takeaways.html`;
      } else if (type === 'quiz') {
        html = exportQuizToHTML(document.title, (contentData.content as any).questions);
        filename = `${document.title}-quiz.html`;
      }

      downloadHTML(html, filename);

      toast({
        variant: 'success',
        title: 'HTML exported',
        description: 'Your HTML file has been downloaded successfully.',
      });
    } catch (error) {
      console.error('HTML export error:', error);
      toast({
        variant: 'error',
        title: 'Export failed',
        description: 'Could not export to HTML. Please try again.',
      });
    }
  };

  const downloadContent = (type: TabType) => {
    const contentData = content[type];
    if (!contentData) return;

    let text = '';
    if (type === 'summary') {
      text = (contentData.content as any).content;
    } else if (type === 'insights') {
      const insights = (contentData.content as any).insights;
      text = insights
        .map((i: any, idx: number) => `${idx + 1}. ${i.title}\n${i.description}\n\nSignificance: ${i.significance}\n`)
        .join('\n');
    } else if (type === 'takeaways') {
      const takeaways = (contentData.content as any).takeaways;
      text = takeaways.map((t: string, idx: number) => `${idx + 1}. ${t}`).join('\n');
    } else if (type === 'quiz') {
      const questions = (contentData.content as any).questions;
      text = questions
        .map((q: any, idx: number) => {
          let str = `${idx + 1}. ${q.question}\n`;
          if (q.options) {
            str += q.options.join('\n') + '\n';
          }
          str += `Answer: ${q.correctAnswer}\n${q.explanation}\n`;
          return str;
        })
        .join('\n');
    }

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${document.title}-${type}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Back button and document info */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-foreground/60 hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </Link>
      </div>

      <div className="glass-card p-8">
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0">
            <FileText className="w-8 h-8 text-primary" />
          </div>
          <div className="flex-1">
            {isEditingTitle ? (
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameDocument();
                    if (e.key === 'Escape') {
                      setIsEditingTitle(false);
                      setNewTitle(document.title);
                    }
                  }}
                  className="flex-1 px-3 py-2 text-2xl font-bold glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
                  autoFocus
                  disabled={isRenamingTitle}
                />
                <button
                  onClick={handleRenameDocument}
                  disabled={isRenamingTitle || !newTitle.trim()}
                  className="glass-button p-2 text-green-600 hover:bg-green-500/10 disabled:opacity-50"
                >
                  <Check className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setIsEditingTitle(false);
                    setNewTitle(document.title);
                  }}
                  disabled={isRenamingTitle}
                  className="glass-button p-2 text-foreground/60 hover:bg-white/5 disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-3xl font-bold">{document.title}</h1>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="glass-button p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Rename document"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-4 text-sm text-foreground/60">
              <span className="uppercase font-medium">{document.fileType}</span>
              <span>•</span>
              <span>{formatFileSize(document.fileSize)}</span>
              {document.pageCount && (
                <>
                  <span>•</span>
                  <span>{document.pageCount} pages</span>
                </>
              )}
              <span>•</span>
              <span>Uploaded {formatDate(document.uploadedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card">
        <div className="border-b border-white/10 px-6">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => tab.available && setActiveTab(tab.id)}
                disabled={!tab.available}
                className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-primary text-primary font-semibold'
                    : tab.available
                    ? 'border-transparent text-foreground/60 hover:text-foreground'
                    : 'border-transparent text-foreground/30 cursor-not-allowed'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-8">
          {/* Summary Tab */}
          {activeTab === 'summary' && content.summary && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Document Summary</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => regenerateContent('summary')}
                    disabled={regeneratingType !== null}
                    className="glass-button text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 inline mr-2 ${regeneratingType === 'summary' ? 'animate-spin' : ''}`} />
                    {regeneratingType === 'summary' ? 'Regenerating...' : 'Regenerate'}
                  </button>
                  <button
                    onClick={() => exportToPDF('summary')}
                    className="glass-button text-sm bg-primary/10 text-primary"
                    title="Export as PDF"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    PDF
                  </button>
                  <button
                    onClick={() => exportToHTML('summary')}
                    className="glass-button text-sm bg-green-500/10 text-green-600"
                    title="Export as HTML"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    HTML
                  </button>
                  <button
                    onClick={() => downloadContent('summary')}
                    className="glass-button text-sm"
                    title="Download as TXT"
                  >
                    <Download className="w-4 h-4 inline mr-2" />
                    TXT
                  </button>
                </div>
              </div>
              <div className="markdown-content">
                <ReactMarkdown>{(content.summary.content as any).content}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Insights Tab */}
          {activeTab === 'insights' && content.insights && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Key Insights</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => regenerateContent('insights')}
                    disabled={regeneratingType !== null}
                    className="glass-button text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 inline mr-2 ${regeneratingType === 'insights' ? 'animate-spin' : ''}`} />
                    {regeneratingType === 'insights' ? 'Regenerating...' : 'Regenerate'}
                  </button>
                  <button
                    onClick={() => exportToPDF('insights')}
                    className="glass-button text-sm bg-primary/10 text-primary"
                    title="Export as PDF"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    PDF
                  </button>
                  <button
                    onClick={() => exportToHTML('insights')}
                    className="glass-button text-sm bg-green-500/10 text-green-600"
                    title="Export as HTML"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    HTML
                  </button>
                  <button
                    onClick={() => downloadContent('insights')}
                    className="glass-button text-sm"
                    title="Download as TXT"
                  >
                    <Download className="w-4 h-4 inline mr-2" />
                    TXT
                  </button>
                </div>
              </div>
              <div className="space-y-4">
                {((content.insights.content as any).insights as Array<any>).map((insight, idx) => (
                  <div key={idx} className="glass-card p-6 space-y-3">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-glass-400 text-white font-bold flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{insight.title}</h3>
                        <p className="text-foreground/80 mb-3">{insight.description}</p>
                        <div className="bg-glass-100/50 border border-glass-200 rounded-lg p-3">
                          <p className="text-sm">
                            <span className="font-semibold">Why it matters:</span> {insight.significance}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Takeaways Tab */}
          {activeTab === 'takeaways' && content.takeaways && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Main Takeaways</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => regenerateContent('takeaways')}
                    disabled={regeneratingType !== null}
                    className="glass-button text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 inline mr-2 ${regeneratingType === 'takeaways' ? 'animate-spin' : ''}`} />
                    {regeneratingType === 'takeaways' ? 'Regenerating...' : 'Regenerate'}
                  </button>
                  <button
                    onClick={() => exportToPDF('takeaways')}
                    className="glass-button text-sm bg-primary/10 text-primary"
                    title="Export as PDF"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    PDF
                  </button>
                  <button
                    onClick={() => exportToHTML('takeaways')}
                    className="glass-button text-sm bg-green-500/10 text-green-600"
                    title="Export as HTML"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    HTML
                  </button>
                  <button
                    onClick={() => downloadContent('takeaways')}
                    className="glass-button text-sm"
                    title="Download as TXT"
                  >
                    <Download className="w-4 h-4 inline mr-2" />
                    TXT
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {((content.takeaways.content as any).takeaways as string[]).map((takeaway, idx) => (
                  <div key={idx} className="glass-card p-5 flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-glass-400 text-white font-bold flex items-center justify-center flex-shrink-0 text-sm">
                      {idx + 1}
                    </div>
                    <p className="flex-1 text-foreground/90 pt-1">{takeaway}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === 'quiz' && content.quiz && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Quiz</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => regenerateContent('quiz')}
                    disabled={regeneratingType !== null}
                    className="glass-button text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 inline mr-2 ${regeneratingType === 'quiz' ? 'animate-spin' : ''}`} />
                    {regeneratingType === 'quiz' ? 'Regenerating...' : 'Regenerate'}
                  </button>
                  <button
                    onClick={() => exportToPDF('quiz')}
                    className="glass-button text-sm bg-primary/10 text-primary"
                    title="Export as PDF"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    PDF
                  </button>
                  <button
                    onClick={() => exportToHTML('quiz')}
                    className="glass-button text-sm bg-green-500/10 text-green-600"
                    title="Export as HTML"
                  >
                    <FileDown className="w-4 h-4 inline mr-2" />
                    HTML
                  </button>
                  <button
                    onClick={() => downloadContent('quiz')}
                    className="glass-button text-sm"
                    title="Download as TXT"
                  >
                    <Download className="w-4 h-4 inline mr-2" />
                    TXT
                  </button>
                </div>
              </div>
              <QuizView
                questions={(content.quiz.content as any).questions}
                userId={userId}
                contentId={content.quiz.id}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
