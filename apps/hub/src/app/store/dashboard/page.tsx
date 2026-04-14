import { redirect } from "next/navigation";

import { hasFeature, type PlanTypeT, type PlanFeatureT, PLAN_FEATURES } from "@zmall/shared";
import { Badge } from "@zmall/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { getStoreAnalytics } from "~/server/telemetry/queries";

export default async function StoreDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?redirect=/store/dashboard");

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
    include: { domains: true },
  });

  if (!store) redirect("/store/signup");

  const plan = store.plan as PlanTypeT;
  const isPro = plan === "PRO";
  const isActive = store.subscriptionStatus === "ACTIVE";

  let analytics: Awaited<ReturnType<typeof getStoreAnalytics>> | null = null;
  if (isPro) {
    try {
      analytics = await getStoreAnalytics(store.id, 30);
    } catch {
      /* tables may not exist yet — show safe empty state */
    }
  }

  const maxBucket = analytics
    ? Math.max(...analytics.score_distribution.map((b) => b.count), 1)
    : 1;

  const planFeatures = Array.from(PLAN_FEATURES[plan]);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate">
            Overview of <span className="font-medium">{store.name}</span>
            &apos;s widget performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PlanBadge plan={plan} />
          <Badge variant={isActive ? "success" : "warning"}>
            {store.subscriptionStatus}
          </Badge>
        </div>
      </div>

      {/* Plan Settings */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Plan Settings</CardTitle>
            <PlanBadge plan={plan} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <Row label="Current Plan" value={plan} />
            <Row label="Status" value={store.subscriptionStatus} />
            <Row
              label="Plan Since"
              value={store.planStartedAt.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            />
            <div className="pt-2">
              <p className="text-xs font-medium text-navy">Features included:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["analytics", "branding_removal", "saved_items", "feedback_details", "high_risk_alerts", "custom_theme", "priority_support"] as PlanFeatureT[]).map(
                  (f) => (
                    <span
                      key={f}
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        hasFeature(plan, f)
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {f.replace(/_/g, " ")}
                      {!hasFeature(plan, f) && " (PRO)"}
                    </span>
                  ),
                )}
              </div>
              {!isPro && (
                <p className="mt-3 text-sm text-copper">
                  Contact your admin to upgrade to PRO for full analytics,
                  branding removal, and more.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Widget Impressions"
          value={
            analytics
              ? analytics.total_impressions.toLocaleString()
              : "0"
          }
          sub="Last 30 days"
        />
        <KpiCard
          label="Avg. Final Score"
          value={
            analytics?.avg_final_score != null
              ? `${analytics.avg_final_score}`
              : "\u2014"
          }
          sub={
            analytics?.avg_final_score != null
              ? "out of 100"
              : "No scores yet"
          }
        />
        <KpiCard
          label="Click-through"
          value={
            analytics?.click_through_rate != null
              ? `${analytics.click_through_rate}%`
              : "\u2014"
          }
          sub={
            analytics?.click_through_rate != null
              ? `${analytics.total_clicks} clicks`
              : "No clicks yet"
          }
        />
        <KpiCard
          label="Avg. Latency"
          value={
            analytics?.avg_latency_ms != null
              ? `${analytics.avg_latency_ms} ms`
              : "\u2014"
          }
          sub={
            analytics?.avg_latency_ms != null
              ? "API response time"
              : "No latency data"
          }
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Store Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Row label="Store ID" value={store.id} mono />
              <Row label="Public Key" value={store.publicKey} mono />
              <Row
                label="Domains"
                value={
                  store.domains.map((d) => d.domain).join(", ") || "None"
                }
              />
              <Row
                label="Created"
                value={store.createdAt.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle>Score Distribution</CardTitle>
              {!isPro && (
                <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                  PRO
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!isPro ? (
              <div className="flex h-48 flex-col items-center justify-center gap-2 text-sm text-slate">
                <p>Score analytics require the PRO plan.</p>
                <p className="text-xs text-copper">
                  Contact your admin to upgrade.
                </p>
              </div>
            ) : !analytics ||
              analytics.score_distribution.every((b) => b.count === 0) ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate">
                No score data yet.
              </div>
            ) : (
              <div className="flex h-48 items-end gap-3">
                {analytics.score_distribution.map((b) => (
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
      </div>
    </>
  );
}

function PlanBadge(props: { plan: string }) {
  if (props.plan === "PRO") {
    return (
      <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
        PRO
      </span>
    );
  }
  return (
    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
      FREE
    </span>
  );
}

function KpiCard(props: { label: string; value: string; sub: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate">
          {props.label}
        </p>
        <p className="mt-2 text-2xl font-bold text-navy">{props.value}</p>
        <p className="mt-1 text-xs text-copper">{props.sub}</p>
      </CardContent>
    </Card>
  );
}

function Row(props: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-sand py-2 last:border-0">
      <span className="text-sm font-medium text-navy">{props.label}</span>
      <span
        className={`text-sm text-slate ${props.mono ? "font-mono text-xs" : ""}`}
      >
        {props.value}
      </span>
    </div>
  );
}
