import { NextResponse } from "next/server";

import { getCurrentAdmin } from "~/server/admin/session";
import { getRecentAuditLogs } from "~/server/admin/queries";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 20, 100);

  try {
    const logs = await getRecentAuditLogs(limit);
    return NextResponse.json({ logs });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
