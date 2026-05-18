import { NextResponse } from 'next/server';
import { getCurrentUser } from '~/server/auth/session';
import { prisma } from '~/server/db/client';

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // store a short-lived token in DB tied to the user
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
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}