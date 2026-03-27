import Link from "next/link";

import { Badge } from "@zmall/ui/badge";
import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { SiteFooter } from "~/app/_components/site-footer";
import { SiteHeader } from "~/app/_components/site-header";
import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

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

  const bodyProfile = await prisma.bodyProfile.findUnique({
    where: { userId: user.id },
  });

  const memberSince = user.createdAt.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  const ratios = bodyProfile?.measurementsJson as PoseRatios | null;
  const skinTone = bodyProfile?.skinTone as SkinTone | null;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-3xl font-bold text-navy">
          Your Profile
        </h1>
        <p className="mt-2 text-sm text-slate">
          Manage your Size Fingerprint and preferences.
        </p>

        <div className="mt-8 flex flex-col gap-6">
          {/* Size Fingerprint card */}
          {bodyProfile ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Size Fingerprint</CardTitle>
                  <Badge variant="success">Completed</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                        value={
                          ratios.shoulder_to_hip_ratio?.toFixed(2) ?? "—"
                        }
                      />
                      <StatBlock
                        label="Torso Ratio"
                        value={ratios.torso_ratio?.toFixed(2) ?? "—"}
                      />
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

                {ratios && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-xs font-medium text-copper hover:text-copper-hover">
                      View all ratios
                    </summary>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {Object.entries(ratios).map(([key, val]) => (
                        <div
                          key={key}
                          className="rounded-lg border border-sand bg-ivory px-2 py-1.5"
                        >
                          <p className="text-[10px] text-slate">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="text-xs font-medium text-navy">
                            {typeof val === "number" ? val.toFixed(3) : "—"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                <p className="mt-4 text-xs text-slate">
                  Last calibrated{" "}
                  {bodyProfile.updatedAt.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>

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
                  Complete your camera sizing to unlock personalised fit scores
                  on every product page.
                </p>
                <div className="mt-4 flex gap-3">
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

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate">
                Style and fit preferences will be configurable here after you
                complete sizing.
              </p>
            </CardContent>
          </Card>

          {/* Danger zone */}
          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate">
                Delete your account and all associated data. This action cannot
                be undone.
              </p>
              <div className="mt-4">
                <Button variant="destructive" size="sm">
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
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
