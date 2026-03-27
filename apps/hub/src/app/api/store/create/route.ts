import { NextResponse } from "next/server";

import { CreateStoreRequest } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";
import { generatePublicKey } from "~/server/store/keys";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = CreateStoreRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  try {
    const existing = await prisma.store.findUnique({
      where: { ownerId: user.id },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You already own a store" },
        { status: 409 },
      );
    }

    const { name, domain } = parsed.data;
    const publicKey = generatePublicKey();

    const store = await prisma.store.create({
      data: {
        ownerId: user.id,
        name,
        publicKey,
        domains: {
          create: { domain },
        },
      },
      include: {
        domains: true,
        integrationSettings: true,
      },
    });

    return NextResponse.json({
      id: store.id,
      name: store.name,
      public_key: store.publicKey,
      created_at: store.createdAt.toISOString(),
      updated_at: store.updatedAt.toISOString(),
      domains: store.domains.map((d) => ({
        id: d.id,
        domain: d.domain,
        created_at: d.createdAt.toISOString(),
      })),
      integration_settings: null,
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
