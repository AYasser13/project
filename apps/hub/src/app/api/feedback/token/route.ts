import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '~/server/auth/session';
import { prisma } from '~/server/db/client';

const CORS = {
  'Access-Control-Allow-Origin': 'https://heshammahamed.github.io',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Credentials': 'true',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(_req: NextRequest) {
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
        { status: 401, headers: CORS }
      );
    }

    // store a short-lived token in DB tied to the user
    const token = crypto.randomUUID();

    await prisma.feedbackToken.create({
      data: {
        token,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    return NextResponse.json({ token }, { headers: CORS });
  } catch (err) {
    console.error('[feedback/token]', err);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500, headers: CORS }
    );
  }
}