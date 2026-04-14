"use client";

import { useEffect, useState } from "react";

import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import type { AdminStoreRowType } from "@zmall/shared";

type SubAction = "active" | "paused" | "disabled";

export default function AdminSubscriptionsPage() {
  const [stores, setStores] = useState<AdminStoreRowType[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  const loadStores = () => {
    setLoading(true);
    void fetch("/api/admin/stores?limit=100")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stores: AdminStoreRowType[] } | null) => {
        if (d) setStores(d.stores);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStores();
  }, []);

  const updateSub = async (storeId: string, status: SubAction) => {
    setActing(storeId);
    try {
      const res = await fetch("/api/admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: storeId, status }),
      });
      if (res.ok) {
        loadStores();
      }
    } finally {
      setActing(null);
    }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
      <p className="mt-1 text-sm text-gray-500">
        Manage store subscription statuses. Actions are logged in the audit trail.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Store Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : stores.length === 0 ? (
            <p className="text-sm text-gray-400">No stores found.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {stores.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{s.name}</p>
                    <p className="text-xs text-gray-500">{s.owner_email}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={s.subscription_status} />
                  </div>

                  <div className="flex gap-2">
                    {s.subscription_status !== "active" && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={acting === s.id}
                        onClick={() => updateSub(s.id, "active")}
                      >
                        Activate
                      </Button>
                    )}
                    {s.subscription_status !== "paused" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={acting === s.id}
                        onClick={() => updateSub(s.id, "paused")}
                      >
                        Pause
                      </Button>
                    )}
                    {s.subscription_status !== "disabled" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={acting === s.id}
                        onClick={() => updateSub(s.id, "disabled")}
                        className="text-red-600 hover:text-red-800"
                      >
                        Disable
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}

function StatusBadge(props: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-green-50 text-green-700",
    paused: "bg-yellow-50 text-yellow-700",
    disabled: "bg-red-50 text-red-700",
  };
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${map[props.status] ?? "bg-gray-100 text-gray-600"}`}>
      {props.status}
    </span>
  );
}
