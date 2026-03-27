import { NextResponse } from "next/server";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: user.id },
      include: {
        domains: { orderBy: { createdAt: "asc" } },
        integrationSettings: true,
      },
    });

    if (!store) {
      return NextResponse.json({ error: "No store found" }, { status: 404 });
    }

    const settings = store.integrationSettings;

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
      integration_settings: settings
        ? {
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
          }
        : null,
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
