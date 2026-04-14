import { NextResponse } from "next/server";

import { getCurrentAdmin } from "~/server/admin/session";
import { listStores } from "~/server/admin/queries";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 50, 100);
  const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

  try {
    const result = await listStores(limit, offset);
    return NextResponse.json(result);
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
