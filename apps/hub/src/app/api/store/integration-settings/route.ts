import { NextResponse } from "next/server";

import { IntegrationSettingsRequest } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: user.id },
    });
    if (!store) {
      return NextResponse.json({ error: "No store found" }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = IntegrationSettingsRequest.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Validation failed" },
        { status: 400 },
      );
    }

    const {
      url_pattern,
      title_selector,
      price_selector,
      size_selector,
      color_selector,
      theme,
      placement,
    } = parsed.data;

    const settings = await prisma.storeIntegrationSettings.upsert({
      where: { storeId: store.id },
      create: {
        storeId: store.id,
        urlPattern: url_pattern,
        titleSelector: title_selector,
        priceSelector: price_selector,
        sizeSelector: size_selector,
        colorSelector: color_selector,
        theme,
        placement,
      },
      update: {
        urlPattern: url_pattern,
        titleSelector: title_selector,
        priceSelector: price_selector,
        sizeSelector: size_selector,
        colorSelector: color_selector,
        theme,
        placement,
      },
    });

    return NextResponse.json({
      id: settings.id,
      url_pattern: settings.urlPattern,
      title_selector: settings.titleSelector,
      price_selector: settings.priceSelector,
      size_selector: settings.sizeSelector,
      color_selector: settings.colorSelector,
      theme: settings.theme,
      placement: settings.placement,
      created_at: settings.createdAt.toISOString(),
      updated_at: settings.updatedAt.toISOString(),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
