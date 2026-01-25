import { auth } from '@/auth';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, preferences } = body;

    // Validate preferences structure
    if (preferences) {
      const { defaultContentTypes, theme, emailNotifications, autoGenerateContent } = preferences;

      if (defaultContentTypes && !Array.isArray(defaultContentTypes)) {
        return NextResponse.json(
          { error: 'defaultContentTypes must be an array' },
          { status: 400 }
        );
      }

      if (theme && !['light', 'dark', 'system'].includes(theme)) {
        return NextResponse.json(
          { error: 'Invalid theme value' },
          { status: 400 }
        );
      }
    }

    // Update user settings
    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (preferences !== undefined) updateData.preferences = preferences;

    const [updated] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, session.user.id))
      .returning();

    return NextResponse.json({
      success: true,
      user: updated,
    });
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Settings fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}
