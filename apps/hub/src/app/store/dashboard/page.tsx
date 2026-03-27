import { redirect } from "next/navigation";

import { Badge } from "@zmall/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

export default async function StoreDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?redirect=/store/dashboard");

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
    include: { domains: true },
  });

  if (!store) redirect("/store/signup");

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
        <Badge variant="success">Active</Badge>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Widget Impressions" value="—" change="—" />
        <KpiCard label="Avg. Final Score" value="—" change="—" />
        <KpiCard label="Click-through" value="—" change="—" />
        <KpiCard label="Avg. Latency" value="—" change="—" />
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
            <CardTitle>Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center text-sm text-slate">
              Chart placeholder — scoring not implemented yet.
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function KpiCard(props: { label: string; value: string; change: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate">
          {props.label}
        </p>
        <p className="mt-2 text-2xl font-bold text-navy">{props.value}</p>
        <p className="mt-1 text-xs text-copper">{props.change}</p>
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
