import { NextResponse } from "next/server";

import type { Prisma } from "@prisma/client";
import { StoreEventRequest } from "@zmall/shared";

import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = StoreEventRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const d = parsed.data;

  try {
    const event = await prisma.storeEvent.create({
      data: {
        storeId: d.store_id,
        eventType: d.event_type,
        productUrl: d.product_url,
        domain: d.domain,
        productId: d.product_id ?? null,
        title: d.title ?? null,
        brand: d.brand ?? null,
        category: d.category ?? null,
        finalScore: d.final_score ?? null,
        fitScore: d.fit_score ?? null,
        riskScore: d.risk_score ?? null,
        matchScore: d.match_score ?? null,
        latencyMs: d.latency_ms ?? null,
        metadata: (d.metadata as Prisma.InputJsonValue) ?? undefined,
      },
    });

    return NextResponse.json({ id: event.id, ok: true });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
