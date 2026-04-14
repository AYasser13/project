import { NextResponse } from "next/server";

import { StoreFeedbackRequest } from "@zmall/shared";

import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = StoreFeedbackRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const d = parsed.data;

  try {
    const fb = await prisma.storeFeedback.create({
      data: {
        storeId: d.store_id,
        productUrl: d.product_url,
        domain: d.domain,
        productId: d.product_id ?? null,
        title: d.title ?? null,
        scoreHelpful: d.score_helpful ?? null,
        fitResult: d.fit_result ?? null,
        selectedSize: d.selected_size ?? null,
        notes: d.notes ?? null,
      },
    });

    return NextResponse.json({ id: fb.id, ok: true });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
