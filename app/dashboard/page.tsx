import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { documents, favorites, documentTags } from '@/lib/db/schema';
import { eq, desc, inArray } from 'drizzle-orm';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { UploadButton } from '@/components/dashboard/upload-button';
import { BulkUploadButton } from '@/components/dashboard/bulk-upload-button';
import { DocumentsSectionWithBatch } from '@/components/dashboard/documents-section-with-batch';
import { RecentlyViewed } from '@/components/dashboard/recently-viewed';
import { DashboardWithShortcuts } from '@/components/dashboard/dashboard-with-shortcuts';

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Fetch user's documents
  const userDocuments = await db.query.documents.findMany({
    where: eq(documents.userId, session.user.id!),
    orderBy: [desc(documents.uploadedAt)],
    limit: 50,
  });

  // Fetch user's favorites
  const userFavorites = await db.query.favorites.findMany({
    where: eq(favorites.userId, session.user.id!),
    columns: {
      documentId: true,
    },
  });

  const favoriteDocumentIds = new Set(userFavorites.map((fav) => fav.documentId));

  // Fetch document tags
  const documentIds = userDocuments.map((doc) => doc.id);
  const docTags =
    documentIds.length > 0
      ? await db.query.documentTags.findMany({
          where: inArray(documentTags.documentId, documentIds),
        })
      : [];

  // Build document-tags mapping
  const documentTagsMap = new Map<string, string[]>();
  for (const dt of docTags) {
    const existing = documentTagsMap.get(dt.documentId) || [];
    documentTagsMap.set(dt.documentId, [...existing, dt.tagId]);
  }

  return (
    <DashboardWithShortcuts>
      <div className="min-h-screen">
        <DashboardHeader user={session.user} />

        <main className="container mx-auto max-w-7xl px-4 py-8">
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="glass-card p-8">
              <h1 className="text-4xl font-bold mb-2">
                Welcome back, <span className="gradient-text">{session.user.name}</span>
              </h1>
              <p className="text-foreground/60 text-lg">
                Upload a document to get started with AI-powered study materials.
              </p>
            </div>

            {/* Recently Viewed Section */}
            {userDocuments.length > 0 && <RecentlyViewed />}

            {/* Upload Section */}
            <div className="glass-card p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Your Documents</h2>
                  <p className="text-foreground/60">
                    {userDocuments.length} document{userDocuments.length !== 1 ? 's' : ''} uploaded
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <BulkUploadButton />
                  <UploadButton />
                </div>
              </div>

{userDocuments.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-glass-100 flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-10 h-10 text-glass-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No documents yet</h3>
                  <p className="text-foreground/60 mb-6">
                    Upload your first PDF or ebook to get started
                  </p>
                  <UploadButton variant="large" />
                </div>
              ) : (
                <DocumentsSectionWithBatch
                  documents={userDocuments}
                  favoriteDocumentIds={favoriteDocumentIds}
                  documentTagsMap={documentTagsMap}
                />
              )}
            </div>
          </div>
        </main>
      </div>
    </DashboardWithShortcuts>
  );
}
