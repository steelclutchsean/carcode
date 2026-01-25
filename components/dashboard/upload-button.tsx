'use client';

import { useState } from 'react';
import { Upload, X, FileText, Sparkles, Brain, Target, Trophy, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';

interface UploadButtonProps {
  variant?: 'default' | 'large';
}

export function UploadButton({ variant = 'default' }: UploadButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [selectedTypes, setSelectedTypes] = useState({
    summary: true,
    insights: true,
    takeaways: true,
    quiz: true,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const router = useRouter();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/epub+zip': ['.epub'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
      }
    },
  });

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Create FormData
      const formData = new FormData();
      formData.append('file', file);
      formData.append('contentTypes', JSON.stringify(selectedTypes));

      setUploadProgress(30);

      // Upload file
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      setUploadProgress(100);

      // Redirect to document page
      router.push(`/document/${data.documentId}`);
      router.refresh();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload document. Please try again.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const toggleContentType = (type: keyof typeof selectedTypes) => {
    setSelectedTypes((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const hasAnySelected = Object.values(selectedTypes).some((v) => v);

  if (variant === 'large') {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold px-8 py-4 text-lg"
      >
        <Upload className="w-5 h-5 inline mr-2" />
        Upload Your First Document
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold"
      >
        <Upload className="w-5 h-5 inline mr-2" />
        Upload Document
      </button>

      {/* Upload Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Upload Document</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-foreground/50 hover:text-foreground"
                disabled={isUploading}
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {!file ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-primary bg-primary/10'
                    : 'border-white/20 hover:border-primary/50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-16 h-16 mx-auto mb-4 text-glass-400" />
                <p className="text-lg font-medium mb-2">
                  {isDragActive ? 'Drop your file here' : 'Drag & drop your document'}
                </p>
                <p className="text-foreground/50 text-sm mb-4">
                  or click to browse
                </p>
                <p className="text-foreground/40 text-xs">
                  Supports PDF, EPUB, DOCX, TXT (max 50MB)
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* File Info */}
                <div className="glass-card p-4 flex items-center gap-4">
                  <FileText className="w-10 h-10 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-foreground/50">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  {!isUploading && (
                    <button
                      onClick={() => setFile(null)}
                      className="text-foreground/50 hover:text-foreground"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {/* Content Type Selection */}
                {!isUploading && (
                  <div>
                    <h3 className="font-semibold mb-4">Select Content to Generate</h3>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:shadow-lg transition-all">
                        <input
                          type="checkbox"
                          checked={selectedTypes.summary}
                          onChange={() => toggleContentType('summary')}
                          className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary/50"
                        />
                        <Sparkles className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">Summary</p>
                          <p className="text-sm text-foreground/60">SparkNotes-style condensed content</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:shadow-lg transition-all">
                        <input
                          type="checkbox"
                          checked={selectedTypes.insights}
                          onChange={() => toggleContentType('insights')}
                          className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary/50"
                        />
                        <Brain className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">Key Insights</p>
                          <p className="text-sm text-foreground/60">Extract important concepts and ideas</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:shadow-lg transition-all">
                        <input
                          type="checkbox"
                          checked={selectedTypes.takeaways}
                          onChange={() => toggleContentType('takeaways')}
                          className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary/50"
                        />
                        <Target className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">Main Takeaways</p>
                          <p className="text-sm text-foreground/60">Actionable conclusions to remember</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 glass-card p-4 cursor-pointer hover:shadow-lg transition-all">
                        <input
                          type="checkbox"
                          checked={selectedTypes.quiz}
                          onChange={() => toggleContentType('quiz')}
                          className="w-5 h-5 rounded border-2 border-primary text-primary focus:ring-2 focus:ring-primary/50"
                        />
                        <Trophy className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">Quiz Questions</p>
                          <p className="text-sm text-foreground/60">Auto-generated test questions</p>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {/* Upload Progress */}
                {isUploading && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Processing your document...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-glass-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-primary to-glass-400 h-full transition-all duration-300 shimmer"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-sm text-foreground/50 text-center">
                      This may take a minute. Extracting text and generating AI content...
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                {!isUploading && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => setFile(null)}
                      className="flex-1 glass-button text-foreground/70"
                    >
                      Change File
                    </button>
                    <button
                      onClick={handleUpload}
                      disabled={!hasAnySelected}
                      className="flex-1 glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Upload & Generate
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
