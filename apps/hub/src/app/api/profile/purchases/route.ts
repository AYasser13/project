import { NextResponse } from "next/server";

import { RecordPurchaseRequest } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";
import { getPurchaseHistory } from "~/server/user-data/queries";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 50, 100);
  const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

  try {
    const result = await getPurchaseHistory(user.id, limit, offset);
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

  const parsed = RecordPurchaseRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const d = parsed.data;

  try {
    const record = await prisma.purchaseRecord.create({
      data: {
        userId: user.id,
        productUrl: d.product_url,
        domain: d.domain,
        storeId: d.store_id ?? null,
        productId: d.product_id ?? null,
        title: d.title ?? null,
        brand: d.brand ?? null,
        price: d.price ?? null,
        currency: d.currency ?? null,
        selectedSize: d.selected_size ?? null,
        fitResult: d.fit_result ?? null,
        purchased: d.purchased,
      },
    });

    return NextResponse.json({ id: record.id, ok: true });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
