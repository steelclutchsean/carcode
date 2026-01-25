import { auth } from '@/auth';
import { db } from '@/lib/db';
import { quizAttempts } from '@/lib/db/schema';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { contentId, score, totalQuestions, answers } = body;

    if (!contentId || score === undefined || !totalQuestions || !answers) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Save quiz attempt
    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        userId: session.user.id,
        contentId,
        score,
        totalQuestions,
        answers,
      })
      .returning();

    return NextResponse.json({
      success: true,
      attempt,
    });
  } catch (error) {
    console.error('Quiz attempt save error:', error);
    return NextResponse.json(
      { error: 'Failed to save quiz attempt' },
      { status: 500 }
    );
  }
}

// GET previous attempts for a quiz
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const contentId = searchParams.get('contentId');

    if (!contentId) {
      return NextResponse.json({ error: 'Content ID required' }, { status: 400 });
    }

    // Get previous attempts
    const attempts = await db.query.quizAttempts.findMany({
      where: (quizAttempts, { and, eq }) =>
        and(
          eq(quizAttempts.userId, session.user.id!),
          eq(quizAttempts.contentId, contentId)
        ),
      orderBy: (quizAttempts, { desc }) => [desc(quizAttempts.completedAt)],
      limit: 10,
    });

    return NextResponse.json({
      attempts,
      bestScore: attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : 0,
      averageScore:
        attempts.length > 0
          ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
          : 0,
      totalAttempts: attempts.length,
    });
  } catch (error) {
    console.error('Quiz attempts fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quiz attempts' },
      { status: 500 }
    );
  }
}
