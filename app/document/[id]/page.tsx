import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { documents, generatedContent } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DocumentViewer } from '@/components/document/document-viewer';

export default async function DocumentPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Fetch document
  const document = await db.query.documents.findFirst({
    where: and(eq(documents.id, params.id), eq(documents.userId, session.user.id!)),
  });

  if (!document) {
    notFound();
  }

  // Fetch generated content
  const content = await db.query.generatedContent.findMany({
    where: eq(generatedContent.documentId, params.id),
  });

  const contentByType = {
    summary: content.find((c) => c.contentType === 'summary'),
    insights: content.find((c) => c.contentType === 'insights'),
    takeaways: content.find((c) => c.contentType === 'takeaways'),
    quiz: content.find((c) => c.contentType === 'quiz'),
  };

  return (
    <div className="min-h-screen">
      <DashboardHeader user={session.user} />

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <DocumentViewer document={document} content={contentByType} userId={session.user.id!} />
      </main>
    </div>
  );
}
