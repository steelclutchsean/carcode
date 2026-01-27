'use client';

import { useState, useRef } from 'react';
import { Upload, X, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UploadResult {
  filename: string;
  success: boolean;
  id?: string;
  error?: string;
}

export function BulkUploadButton() {
  const [showModal, setShowModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [uploadComplete, setUploadComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 10) {
      alert('Maximum 10 files allowed');
      return;
    }
    setSelectedFiles(files);
    setResults([]);
    setUploadComplete(false);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setResults([]);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });

      const response = await fetch('/api/documents/bulk-upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setResults([...data.results, ...data.errors]);
      setUploadComplete(true);

      // Refresh the page after a short delay
      setTimeout(() => {
        router.refresh();
      }, 1500);
    } catch (error) {
      console.error('Upload error:', error);
      alert(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const resetModal = () => {
    setShowModal(false);
    setSelectedFiles([]);
    setResults([]);
    setUploadComplete(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
      >
        <Upload className="w-4 h-4" />
        Bulk Upload
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-card p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Bulk Upload Documents</h2>
              <button
                onClick={resetModal}
                className="glass-button p-2 hover:bg-red-500/10 hover:text-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!uploadComplete ? (
              <>
                {/* File Input */}
                <div className="mb-6">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.epub,.docx,.txt"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="bulk-file-input"
                  />
                  <label
                    htmlFor="bulk-file-input"
                    className="block w-full p-8 border-2 border-dashed border-white/20 rounded-lg hover:border-primary/50 transition-colors cursor-pointer text-center"
                  >
                    <Upload className="w-12 h-12 text-primary mx-auto mb-4" />
                    <p className="font-medium mb-1">
                      Click to select files or drag and drop
                    </p>
                    <p className="text-sm text-foreground/60">
                      PDF, EPUB, DOCX, or TXT (max 10 files, 50MB each)
                    </p>
                  </label>
                </div>

                {/* Selected Files List */}
                {selectedFiles.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">
                      Selected Files ({selectedFiles.length})
                    </h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 glass-card"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{file.name}</p>
                            <p className="text-sm text-foreground/60">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFile(index)}
                            disabled={uploading}
                            className="glass-button p-2 hover:bg-red-500/10 hover:text-red-500 transition-colors ml-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload Button */}
                <div className="flex gap-3">
                  <button
                    onClick={resetModal}
                    disabled={uploading}
                    className="flex-1 glass-button py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpload}
                    disabled={uploading || selectedFiles.length === 0}
                    className="flex-1 glass-button bg-primary/20 hover:bg-primary/30 text-primary font-semibold py-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        Upload {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              /* Upload Results */
              <div className="space-y-4">
                <div className="text-center py-4">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Upload Complete!</h3>
                  <p className="text-foreground/60">
                    {results.filter((r) => r.success).length} of{' '}
                    {results.length} files uploaded successfully
                  </p>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 glass-card ${
                        result.success
                          ? 'border-l-4 border-green-500'
                          : 'border-l-4 border-red-500'
                      }`}
                    >
                      {result.success ? (
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{result.filename}</p>
                        {result.error && (
                          <p className="text-sm text-red-500">{result.error}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={resetModal}
                  className="w-full glass-button bg-primary/20 hover:bg-primary/30 text-primary font-semibold py-3 transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
