"use client";

import { useCallback, useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

interface DailyImpressions {
  date: string;
  count: number;
}

interface ScoreBucket {
  bucket: string;
  count: number;
}

interface HighRiskProduct {
  product_url: string;
  title: string | null;
  avg_risk: number;
  impressions: number;
}

interface FeedbackSummary {
  total: number;
  score_helpful_pct: number | null;
  fit_ok_pct: number | null;
  fit_too_small_pct: number | null;
  fit_too_large_pct: number | null;
}

interface AnalyticsData {
  total_impressions: number;
  total_clicks: number;
  avg_final_score: number | null;
  avg_latency_ms: number | null;
  click_through_rate: number | null;
  daily_impressions: DailyImpressions[];
  score_distribution: ScoreBucket[];
  high_risk_products: HighRiskProduct[];
  feedback: FeedbackSummary;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [planRestricted, setPlanRestricted] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch("/api/analytics/summary");
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
        };
        if (body.code === "PLAN_RESTRICTED") {
          setPlanRestricted(true);
          return;
        }
        setError(body.error ?? "Failed to load analytics");
        return;
      }
      const json = (await res.json()) as AnalyticsData;
      setData(json);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading && !planRestricted) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate">
        Loading analytics...
      </div>
    );
  }

  if (planRestricted) {
    return (
      <>
        <h1 className="font-display text-2xl font-bold text-navy">Analytics</h1>
        <p className="mt-1 text-sm text-slate">
          Widget performance and score insights for your store.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-lg border border-sand bg-ivory p-12">
          <span className="rounded bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
            PRO Feature
          </span>
          <p className="text-center text-sm text-slate">
            Detailed analytics — impressions, score distribution, high-risk products,
            and shopper feedback — require the PRO plan.
          </p>
          <p className="text-center text-xs text-copper">
            Contact your admin to upgrade.
          </p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate">
        {error}
      </div>
    );
  }

  if (!data) return null;

  const maxDaily = Math.max(...data.daily_impressions.map((d) => d.count), 1);
  const maxBucket = Math.max(
    ...data.score_distribution.map((b) => b.count),
    1,
  );

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-navy">Analytics</h1>
      <p className="mt-1 text-sm text-slate">
        Widget performance and score insights for your store.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Impressions chart */}
        <Card>
          <CardHeader>
            <CardTitle>
              Widget Impressions ({data.total_impressions.toLocaleString()})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.daily_impressions.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate">
                No impression data yet.
              </div>
            ) : (
              <div className="flex h-48 items-end gap-1">
                {data.daily_impressions.map((d) => (
                  <div
                    key={d.date}
                    className="group relative flex flex-1 flex-col items-center"
                  >
                    <div
                      className="w-full rounded-t bg-copper/80 transition-colors group-hover:bg-copper"
                      style={{
                        height: `${Math.max((d.count / maxDaily) * 160, 2)}px`,
                      }}
                    />
                    <div className="absolute -top-6 hidden rounded bg-navy px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                      {d.count}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {data.daily_impressions.length > 0 && (
              <div className="mt-2 flex justify-between text-[10px] text-slate">
                <span>{data.daily_impressions[0]?.date}</span>
                <span>
                  {data.daily_impressions[data.daily_impressions.length - 1]?.date}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Score distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Final Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {data.score_distribution.every((b) => b.count === 0) ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate">
                No score data yet.
              </div>
            ) : (
              <div className="flex h-48 items-end gap-3">
                {data.score_distribution.map((b) => (
                  <div
                    key={b.bucket}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="text-xs font-medium text-navy">
                      {b.count}
                    </span>
                    <div
                      className="w-full rounded-t bg-navy/70"
                      style={{
                        height: `${Math.max((b.count / maxBucket) * 140, 2)}px`,
                      }}
                    />
                    <span className="text-[10px] text-slate">{b.bucket}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* High risk products */}
        <Card>
          <CardHeader>
            <CardTitle>High Risk Products</CardTitle>
          </CardHeader>
          <CardContent>
            {data.high_risk_products.length === 0 ? (
              <p className="text-sm text-slate">
                No high-risk products detected yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {data.high_risk_products.map((p) => (
                  <div
                    key={p.product_url}
                    className="flex items-center justify-between border-b border-sand py-2 last:border-0"
                  >
                    <div>
                      <p className="text-sm text-navy line-clamp-1">
                        {p.title ?? p.product_url}
                      </p>
                      <p className="text-xs text-slate">
                        {p.impressions} impression{p.impressions !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                      Risk {p.avg_risk}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Feedback summary */}
        <Card>
          <CardHeader>
            <CardTitle>
              Shopper Feedback ({data.feedback.total})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.feedback.total === 0 ? (
              <p className="text-sm text-slate">
                No feedback received yet.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-navy">
                    {data.feedback.score_helpful_pct ?? "\u2014"}
                    {data.feedback.score_helpful_pct != null && "%"}
                  </p>
                  <p className="text-xs text-slate">Score helpful</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-navy">
                    {data.feedback.fit_ok_pct ?? "\u2014"}
                    {data.feedback.fit_ok_pct != null && "%"}
                  </p>
                  <p className="text-xs text-slate">Fit was OK</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-navy">
                    {data.feedback.fit_too_small_pct ?? "\u2014"}
                    {data.feedback.fit_too_small_pct != null && "%"}
                  </p>
                  <p className="text-xs text-slate">Too small</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
