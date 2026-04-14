import type { StoreAnalyticsSummaryType } from "@zmall/shared";

import { prisma } from "~/server/db/client";

export async function getStoreAnalytics(
  storeId: string,
  days = 30,
): Promise<StoreAnalyticsSummaryType> {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [
    totalImpressions,
    totalClicks,
    scoreAgg,
    latencyAgg,
    dailyRaw,
    scoreRaw,
    riskProducts,
    feedbackAll,
  ] = await Promise.all([
    prisma.storeEvent.count({
      where: { storeId, eventType: "impression", createdAt: { gte: since } },
    }),
    prisma.storeEvent.count({
      where: { storeId, eventType: "click", createdAt: { gte: since } },
    }),
    prisma.storeEvent.aggregate({
      where: { storeId, eventType: "score", createdAt: { gte: since }, finalScore: { not: null } },
      _avg: { finalScore: true },
    }),
    prisma.storeEvent.aggregate({
      where: { storeId, eventType: "latency", createdAt: { gte: since }, latencyMs: { not: null } },
      _avg: { latencyMs: true },
    }),
    prisma.$queryRawUnsafe<Array<{ day: string; cnt: bigint }>>(
      `SELECT TO_CHAR("created_at", 'YYYY-MM-DD') AS day, COUNT(*)::bigint AS cnt
       FROM store_events
       WHERE store_id = $1 AND event_type = 'impression' AND created_at >= $2
       GROUP BY day ORDER BY day`,
      storeId,
      since,
    ),
    prisma.storeEvent.findMany({
      where: { storeId, eventType: "score", createdAt: { gte: since }, finalScore: { not: null } },
      select: { finalScore: true },
    }),
    prisma.$queryRawUnsafe<Array<{ product_url: string; title: string | null; avg_risk: number; impressions: bigint }>>(
      `SELECT
         product_url,
         MAX(title) AS title,
         AVG(risk_score)::float AS avg_risk,
         COUNT(*)::bigint AS impressions
       FROM store_events
       WHERE store_id = $1 AND event_type = 'score' AND risk_score IS NOT NULL AND created_at >= $2
       GROUP BY product_url
       HAVING AVG(risk_score) >= 50
       ORDER BY avg_risk DESC
       LIMIT 10`,
      storeId,
      since,
    ),
    prisma.storeFeedback.findMany({
      where: { storeId, createdAt: { gte: since } },
      select: { scoreHelpful: true, fitResult: true },
    }),
  ]);

  const dailyImpressions = dailyRaw.map((r) => ({
    date: r.day,
    count: Number(r.cnt),
  }));

  const buckets: Record<string, number> = {
    "0-20": 0,
    "21-40": 0,
    "41-60": 0,
    "61-80": 0,
    "81-100": 0,
  };
  for (const ev of scoreRaw) {
    const s = ev.finalScore!;
    if (s <= 20) buckets["0-20"]!++;
    else if (s <= 40) buckets["21-40"]!++;
    else if (s <= 60) buckets["41-60"]!++;
    else if (s <= 80) buckets["61-80"]!++;
    else buckets["81-100"]!++;
  }
  const scoreDistribution = Object.entries(buckets).map(([bucket, count]) => ({
    bucket,
    count,
  }));

  const highRiskProducts = riskProducts.map((r) => ({
    product_url: r.product_url,
    title: r.title,
    avg_risk: Math.round(r.avg_risk),
    impressions: Number(r.impressions),
  }));

  const fbTotal = feedbackAll.length;
  const helpfulCount = feedbackAll.filter((f) => f.scoreHelpful === true).length;
  const helpfulAnswered = feedbackAll.filter((f) => f.scoreHelpful !== null).length;
  const fitOk = feedbackAll.filter((f) => f.fitResult === "ok").length;
  const fitSmall = feedbackAll.filter((f) => f.fitResult === "too_small").length;
  const fitLarge = feedbackAll.filter((f) => f.fitResult === "too_large").length;
  const fitAnswered = feedbackAll.filter((f) => f.fitResult !== null).length;

  const feedback = {
    total: fbTotal,
    score_helpful_pct: helpfulAnswered > 0 ? Math.round((helpfulCount / helpfulAnswered) * 100) : null,
    fit_ok_pct: fitAnswered > 0 ? Math.round((fitOk / fitAnswered) * 100) : null,
    fit_too_small_pct: fitAnswered > 0 ? Math.round((fitSmall / fitAnswered) * 100) : null,
    fit_too_large_pct: fitAnswered > 0 ? Math.round((fitLarge / fitAnswered) * 100) : null,
  };

  const ctr =
    totalImpressions > 0
      ? Math.round((totalClicks / totalImpressions) * 10000) / 100
      : null;

  return {
    total_impressions: totalImpressions,
    total_clicks: totalClicks,
    avg_final_score: scoreAgg._avg.finalScore != null ? Math.round(scoreAgg._avg.finalScore) : null,
    avg_latency_ms: latencyAgg._avg.latencyMs != null ? Math.round(latencyAgg._avg.latencyMs) : null,
    click_through_rate: ctr,
    daily_impressions: dailyImpressions,
    score_distribution: scoreDistribution,
    high_risk_products: highRiskProducts,
    feedback,
  };
}
