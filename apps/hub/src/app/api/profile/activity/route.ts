import { NextResponse } from "next/server";

import { getCurrentUser } from "~/server/auth/session";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";
import {
  getRecentActivity,
  getBehaviorSummary,
} from "~/server/user-data/queries";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 30, 100);

  try {
    const [activity, summary] = await Promise.all([
      getRecentActivity(user.id, limit),
      getBehaviorSummary(user.id),
    ]);

    return NextResponse.json({ activity, summary });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
