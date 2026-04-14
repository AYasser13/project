import { NextResponse } from "next/server";

import { SaveItemRequest, UnsaveItemRequest } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";
import { getSavedItems, isItemSaved } from "~/server/user-data/queries";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);

  const checkUrl = url.searchParams.get("check");
  if (checkUrl) {
    try {
      const saved = await isItemSaved(user.id, checkUrl);
      return NextResponse.json({ saved });
    } catch (err) {
      if (isTableMissing(err)) {
        return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
      }
      throw err;
    }
  }

  const limit = Math.min(Number(url.searchParams.get("limit")) || 50, 100);
  const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

  try {
    const result = await getSavedItems(user.id, limit, offset);
    return NextResponse.json(result);
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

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

  const parsed = SaveItemRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const d = parsed.data;

  try {
    const item = await prisma.savedItem.upsert({
      where: {
        userId_productUrl: { userId: user.id, productUrl: d.product_url },
      },
      create: {
        userId: user.id,
        productUrl: d.product_url,
        domain: d.domain,
        storeId: d.store_id ?? null,
        productId: d.product_id ?? null,
        title: d.title ?? null,
        brand: d.brand ?? null,
        price: d.price ?? null,
        currency: d.currency ?? null,
        imageUrl: d.image_url ?? null,
        category: d.category ?? null,
      },
      update: {
        title: d.title ?? undefined,
        brand: d.brand ?? undefined,
        price: d.price ?? undefined,
        imageUrl: d.image_url ?? undefined,
      },
    });

    return NextResponse.json({
      id: item.id,
      product_url: item.productUrl,
      saved: true,
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

export async function DELETE(request: Request) {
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

  const parsed = UnsaveItemRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  try {
    await prisma.savedItem.deleteMany({
      where: { userId: user.id, productUrl: parsed.data.product_url },
    });

    return NextResponse.json({ saved: false, ok: true });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
