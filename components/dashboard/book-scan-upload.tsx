'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, X, Loader2, BookOpen } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface BookScanResult {
  title: string;
  author: string;
  isbn?: string;
  confidence: string;
  metadata?: any;
}

export function BookScanUpload() {
  const [isScanning, setIsScanning] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<BookScanResult | null>(null);
  const router = useRouter();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Scan the book
    await scanBook(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const scanBook = async (file: File) => {
    setIsScanning(true);
    setScanResult(null);

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const response = await fetch('/api/book-scan', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to scan book');
      }

      const data = await response.json();
      setScanResult(data.book);

      toast({
        variant: 'success',
        title: 'Book identified!',
        description: `Found: ${data.book.title} by ${data.book.author}`,
      });
    } catch (error) {
      console.error('Book scan error:', error);
      toast({
        variant: 'error',
        title: 'Scan failed',
        description: 'Could not identify the book. Please try a clearer photo.',
      });
    } finally {
      setIsScanning(false);
    }
  };

  const createDocument = async () => {
    if (!scanResult) return;

    // For now, we'll just show a message since we need the actual book text
    // In a real implementation, this would fetch the book text or allow manual upload
    toast({
      variant: 'info',
      title: 'Book identified',
      description: 'Please upload the book file (PDF/EPUB) to generate study materials.',
    });

    // Redirect to dashboard with book info in URL params
    router.push(
      `/dashboard?bookTitle=${encodeURIComponent(scanResult.title)}&bookAuthor=${encodeURIComponent(scanResult.author)}`
    );
  };

  const reset = () => {
    setPreview(null);
    setScanResult(null);
  };

  return (
    <div className="space-y-6">
      {!preview ? (
        <div
          {...getRootProps()}
          className={`glass-card p-12 border-2 border-dashed transition-all cursor-pointer ${
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-white/20 hover:border-primary/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center mx-auto">
              {isDragActive ? (
                <Upload className="w-10 h-10 text-primary animate-bounce" />
              ) : (
                <Camera className="w-10 h-10 text-primary" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Scan a Book Cover</h3>
              <p className="text-foreground/60">
                {isDragActive
                  ? 'Drop your photo here...'
                  : 'Take a photo of a book cover or drag and drop an image'}
              </p>
            </div>
            <div className="flex items-center justify-center gap-4 text-sm text-foreground/50">
              <span>JPEG</span>
              <span>•</span>
              <span>PNG</span>
              <span>•</span>
              <span>WebP</span>
              <span>•</span>
              <span>Max 10MB</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card p-6 space-y-6">
          {/* Preview and Result */}
          <div className="flex items-start gap-6">
            {/* Image Preview */}
            <div className="relative w-48 h-64 flex-shrink-0">
              <img
                src={preview}
                alt="Book cover preview"
                className="w-full h-full object-cover rounded-lg shadow-xl"
              />
              <button
                onClick={reset}
                className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scan Result */}
            <div className="flex-1 space-y-4">
              {isScanning ? (
                <div className="flex items-center gap-3 text-foreground/60">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span>Analyzing book cover...</span>
                </div>
              ) : scanResult ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-1">{scanResult.title}</h3>
                      <p className="text-lg text-foreground/70 mb-2">by {scanResult.author}</p>
                      {scanResult.isbn && (
                        <p className="text-sm text-foreground/50">ISBN: {scanResult.isbn}</p>
                      )}
                    </div>
                  </div>

                  {/* Confidence Badge */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground/60">Confidence:</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        scanResult.confidence === 'high'
                          ? 'bg-green-500/20 text-green-600'
                          : scanResult.confidence === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-600'
                          : 'bg-red-500/20 text-red-600'
                      }`}
                    >
                      {scanResult.confidence.toUpperCase()}
                    </span>
                  </div>

                  {/* Additional Metadata */}
                  {scanResult.metadata && (
                    <div className="glass-card p-4 space-y-2 text-sm">
                      {scanResult.metadata.publishDate && (
                        <div>
                          <span className="text-foreground/60">Published:</span>{' '}
                          <span className="font-medium">{scanResult.metadata.publishDate}</span>
                        </div>
                      )}
                      {scanResult.metadata.publisher && (
                        <div>
                          <span className="text-foreground/60">Publisher:</span>{' '}
                          <span className="font-medium">{scanResult.metadata.publisher}</span>
                        </div>
                      )}
                      {scanResult.metadata.pageCount && (
                        <div>
                          <span className="text-foreground/60">Pages:</span>{' '}
                          <span className="font-medium">{scanResult.metadata.pageCount}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={createDocument}
                      className="flex-1 glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold py-3"
                    >
                      Continue with This Book
                    </button>
                    <button onClick={reset} className="glass-button px-6 py-3">
                      Try Another
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-foreground/60">
                  Unable to identify book. Please try a clearer photo.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
