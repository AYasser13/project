import { NextResponse } from "next/server";

import { getCurrentAdmin } from "~/server/admin/session";
import { getDashboardStats } from "~/server/admin/queries";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
