import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '~/server/db/client';


const CORS = {
  'Access-Control-Allow-Origin': 'https://heshammahamed.github.io',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Credentials': 'true',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.rating || !body.fit || !body.widgetId) {
      return NextResponse.json(
        { ok: false, error: 'Missing required fields' },
        { status: 400, headers: CORS }
      );
    }

    // get user from feedback token passed by widget
    let userName: string | null = null;
    let userEmail: string | null = null;
    try {
      const token = body.feedbackToken;
      if (token) {
        const record = await prisma.feedbackToken.findUnique({
          where: { token },
        });
        if (record && !record.used && record.expiresAt > new Date()) {
          userName  = record.userName;
          userEmail = record.userEmail;
          await prisma.feedbackToken.update({
            where: { token },
            data:  { used: true },
          });
        }
      }
    } catch {
      /* proceed without user info */
    }

    await prisma.storeFeedback.create({
      data: {
        storeId:    body.widgetId,
        productUrl: body.itemId ?? 'unknown',
        domain:     'widget',
        productId:  body.itemId ?? null,
        rating:     body.rating,
        fit:        body.fit,
        tags:       body.tags ?? [],
        comment:    body.comment ?? null,
        userName:   userName,
        userEmail:  userEmail,
      },
    });

    return NextResponse.json({ ok: true }, { headers: CORS });
  } catch (err) {
    console.error('[feedback] POST error:', err);
    return NextResponse.json(
      { ok: false, error: 'Internal server error' },
      { status: 500, headers: CORS }
    );
  }
}

export async function GET() {
  try {
    const entries = await prisma.storeFeedback.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    return NextResponse.json({ ok: true, entries }, { headers: CORS });
  } catch (err) {
    console.error('[feedback] GET error:', err);
    return NextResponse.json(
      { ok: false, error: 'Internal server error' },
      { status: 500, headers: CORS }
    );
  }
}