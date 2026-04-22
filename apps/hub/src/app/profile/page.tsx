import Link from "next/link";

import { Badge } from "@zmall/ui/badge";
import { Button } from "@zmall/ui/button";
import { DeleteAccountButton } from "./_component/deleteButton"
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { SiteFooter } from "~/app/_components/site-footer";
import { SiteHeader } from "~/app/_components/site-header";
import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import {
  getSavedItems,
  getRecentActivity,
  getPurchaseHistory,
  getBehaviorSummary,
} from "~/server/user-data/queries";

interface PoseRatios {
  shoulder_width_ratio?: number;
  hip_width_ratio?: number;
  torso_ratio?: number;
  shoulder_to_hip_ratio?: number;
  left_arm_ratio?: number;
  right_arm_ratio?: number;
  left_leg_ratio?: number;
  right_leg_ratio?: number;
}

interface SkinTone {
  avg_rgb: [number, number, number];
  tone_category: string;
}

const SHAPE_LABELS: Record<string, string> = {
  athletic: "Athletic",
  rectangle: "Rectangle",
  triangle: "Triangle",
  inverted_triangle: "Inverted Triangle",
  round: "Round",
  other: "Other",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [bodyProfile, savedResult, activityList, purchaseResult, summary] =
    await Promise.all([
      prisma.bodyProfile.findUnique({ where: { userId: user.id } }),
      getSavedItems(user.id, 6),
      getRecentActivity(user.id, 10),
      getPurchaseHistory(user.id, 6),
      getBehaviorSummary(user.id),
    ]);

  const memberSince = user.createdAt.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  const ratios = bodyProfile?.measurementsJson as PoseRatios | null;
  const skinTone = bodyProfile?.skinTone as SkinTone | null;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-display text-3xl font-bold text-navy">
          Your Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate">
          Your profile, saved items, activity, and purchase history.
        </p>

        {/* Behavior summary */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-7">
          <StatCard label="Views" value={summary.total_views} />
          <StatCard label="Clicks" value={summary.total_clicks} />
          <StatCard label="Saved" value={summary.total_saves} />
          <StatCard label="Purchased" value={summary.total_purchases} />
          <StatCard label="Not Purchased" value={summary.total_not_purchased} />
          <StatCard label="Stores Visited" value={summary.unique_domains} />
          <StatCard label="Products Seen" value={summary.unique_products} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Size Fingerprint */}
          {bodyProfile ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Size Fingerprint</CardTitle>
                  <Badge variant="success">Completed</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <StatBlock
                    label="Body Shape"
                    value={
                      SHAPE_LABELS[bodyProfile.bodyShapeClass] ??
                      bodyProfile.bodyShapeClass
                    }
                  />
                  <StatBlock
                    label="Confidence"
                    value={`${Math.round(bodyProfile.measurementConfidence * 100)}%`}
                  />
                  {ratios && (
                    <>
                      <StatBlock
                        label="Shoulder/Hip"
                        value={ratios.shoulder_to_hip_ratio?.toFixed(2) ?? "\u2014"}
                      />
                      <StatBlock
                        label="Torso Ratio"
                        value={ratios.torso_ratio?.toFixed(2) ?? "\u2014"}
                      />

                      {/* The Change */}
                      <details className="col-span-2 mt-2">
                        <summary className="cursor-pointer text-xs font-medium text-copper hover:text-copper-hover">
                          View all ratios
                        </summary>

                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {Object.entries(ratios).map(([key, val]) => (
                            <div
                              key={key}
                              className="rounded-lg border border-sand bg-ivory px-2 py-1.5"
                            >
                              <p className="text-[10px] text-slate">
                                {key.replace(/_/g, " ")}
                              </p>
                              <p className="text-xs font-medium text-navy">
                                {typeof val === "number" ? val.toFixed(3) : "\u2014"}
                              </p>
                            </div>
                          ))}
                        </div>
                      </details>
                    </>
                  )}
                </div>

                {skinTone && (
                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-full border border-sand"
                      style={{
                        backgroundColor: `rgb(${skinTone.avg_rgb.join(",")})`,
                      }}
                    />
                    <div>
                      <p className="text-xs text-slate">Skin Tone</p>
                      <p className="text-sm font-medium text-navy">
                        {skinTone.tone_category.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <Link href="/onboarding/camera">
                    <Button variant="secondary" size="sm">
                      Recalibrate
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Size Fingerprint</CardTitle>
                  <Badge variant="warning">Not completed</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate">
                  Complete your camera sizing to unlock personalised fit scores.
                </p>
                <div className="mt-4">
                  <Link href="/onboarding/camera">
                    <Button size="sm">Complete Sizing</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Account info */}
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <Row label="Email" value={user.email} />
                <Row label="Name" value={user.name} />
                <Row label="Member since" value={memberSince} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Saved Items */}
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Saved Items ({savedResult.total})</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {savedResult.items.length === 0 ? (
              <p className="text-sm text-slate">
                No saved items yet. Save products from store pages using the Z-Mall widget.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {savedResult.items.map((item) => (
                  <a
                    key={item.id}
                    href={item.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-2 rounded-lg border border-sand bg-ivory p-3 transition-shadow hover:shadow-md"
                  >
                    {item.image_url && (
                      <div className="h-24 w-full overflow-hidden rounded bg-sand/30">
                        <img
                          src={item.image_url}
                          alt={item.title ?? "Product"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-sm font-medium text-navy line-clamp-2 group-hover:text-copper">
                      {item.title ?? "Untitled Product"}
                    </p>
                    <div className="flex items-center justify-between">
                      {item.brand && (
                        <span className="text-xs text-slate">{item.brand}</span>
                      )}
                      {item.price != null && (
                        <span className="text-xs font-medium text-navy">
                          {item.currency ?? "$"}{item.price.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate">{item.domain}</span>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activityList.length === 0 ? (
              <p className="text-sm text-slate">No activity recorded yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {activityList.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between border-b border-sand py-2 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <EventBadge type={a.event_type} />
                      <div>
                        <p className="text-sm text-navy line-clamp-1">
                          {a.title ?? a.product_url}
                        </p>
                        <p className="text-xs text-slate">
                          {a.domain}
                          {a.brand ? ` \u00B7 ${a.brand}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-slate">
                      {new Date(a.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Purchase History */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Purchase History ({purchaseResult.total})</CardTitle>
          </CardHeader>
          <CardContent>
            {purchaseResult.purchases.length === 0 ? (
              <p className="text-sm text-slate">No purchase records yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {purchaseResult.purchases.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between border-b border-sand py-2 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-navy">
                        {p.title ?? p.product_url}
                      </p>
                      <p className="text-xs text-slate">
                        {p.domain}
                        {p.selected_size ? ` \u00B7 Size ${p.selected_size}` : ""}
                        {p.fit_result ? ` \u00B7 ${p.fit_result.replace("_", " ")}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.price != null && (
                        <span className="text-sm font-medium text-navy">
                          {p.currency ?? "$"}{p.price.toFixed(2)}
                        </span>
                      )}
                      <Badge variant={p.purchased ? "success" : "warning"}>
                        {p.purchased ? "Purchased" : "Not purchased"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="mt-6 border-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">Delete Account</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate">
              Delete your account and all associated data. This action cannot be
              undone.
            </p>
            <div className="mt-4">
              <DeleteAccountButton />
            </div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}

function StatCard(props: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-sand bg-ivory px-3 py-3">
      <p className="text-xs text-slate">{props.label}</p>
      <p className="text-lg font-bold text-navy">{props.value}</p>
    </div>
  );
}

function StatBlock(props: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-sand bg-ivory px-3 py-2">
      <p className="text-xs text-slate">{props.label}</p>
      <p className="text-sm font-semibold text-navy">{props.value}</p>
    </div>
  );
}

function Row(props: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-sand py-2 last:border-0">
      <span className="text-sm font-medium text-navy">{props.label}</span>
      <span className="text-sm text-slate">{props.value}</span>
    </div>
  );
}

const EVENT_STYLES: Record<string, { label: string; color: string }> = {
  view: { label: "Viewed", color: "bg-blue-50 text-blue-700" },
  click: { label: "Clicked", color: "bg-purple-50 text-purple-700" },
  save: { label: "Saved", color: "bg-amber-50 text-amber-700" },
  unsave: { label: "Unsaved", color: "bg-gray-50 text-gray-600" },
  purchase: { label: "Purchased", color: "bg-green-50 text-green-700" },
  not_purchased: { label: "Not Purchased", color: "bg-red-50 text-red-700" },
};

function EventBadge(props: { type: string }) {
  const style = EVENT_STYLES[props.type] ?? {
    label: props.type,
    color: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${style.color}`}
    >
      {style.label}
    </span>
  );
}
