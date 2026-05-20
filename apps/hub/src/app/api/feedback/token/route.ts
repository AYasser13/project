import { NextResponse } from 'next/server';
import { getCurrentUser } from '~/server/auth/session';
import { prisma } from '~/server/db/client';

// CORS is handled by middleware (withCors) for all /api/feedback/* paths.
// This endpoint is called same-origin from the login page after successful
// authentication — no CORS headers are needed here.

export async function POST() {
  try {
    let user: Awaited<ReturnType<typeof getCurrentUser>> | null = null;

    try {
      user = await getCurrentUser();
    } catch {
      user = null;
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = crypto.randomUUID();

    await prisma.feedbackToken.create({
      data: {
        token,
        userId:    user.id,
        userName:  user.name,
        userEmail: user.email,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    return NextResponse.json({ token });
  } catch (err) {
    console.error('[feedback/token]', err);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}