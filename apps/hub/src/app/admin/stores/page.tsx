"use client";

import { useEffect, useState } from "react";

import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import type { AdminStoreRowType } from "@zmall/shared";

export default function AdminStoresPage() {
  const [stores, setStores] = useState<AdminStoreRowType[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);
  const limit = 20;

  const loadStores = (off = offset) => {
    setLoading(true);
    void fetch(`/api/admin/stores?limit=${limit}&offset=${off}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stores: AdminStoreRowType[]; total: number } | null) => {
        if (d) {
          setStores(d.stores);
          setTotal(d.total);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStores(offset);
  }, [offset]);

  const togglePlan = async (storeId: string, currentPlan: string) => {
    setActing(storeId);
    const newPlan = currentPlan === "PRO" ? "FREE" : "PRO";
    try {
      const res = await fetch(`/api/admin/stores/${storeId}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: newPlan }),
      });
      if (res.ok) loadStores(offset);
    } finally {
      setActing(null);
    }
  };

  const setStatus = async (storeId: string, status: string) => {
    setActing(storeId);
    try {
      const res = await fetch(`/api/admin/stores/${storeId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) loadStores(offset);
    } finally {
      setActing(null);
    }
  };

  const freeCount = stores.filter((s) => s.plan === "FREE").length;
  const proCount = stores.filter((s) => s.plan === "PRO").length;
  const freeW = total > 0 ? Math.round((freeCount / stores.length) * 100) : 0;
  const proW = 100 - freeW;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
          <p className="mt-1 text-sm text-gray-500">
            {total} registered store{total !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Plan distribution bar */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Plan Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {stores.length === 0 ? (
            <p className="text-sm text-gray-400">No stores yet.</p>
          ) : (
            <>
              <div className="flex h-6 overflow-hidden rounded-full">
                {freeW > 0 && (
                  <div
                    className="flex items-center justify-center bg-gray-300 text-[10px] font-medium text-gray-700"
                    style={{ width: `${freeW}%` }}
                  >
                    Free {freeCount}
                  </div>
                )}
                {proW > 0 && (
                  <div
                    className="flex items-center justify-center bg-amber-500 text-[10px] font-medium text-white"
                    style={{ width: `${proW}%` }}
                  >
                    Pro {proCount}
                  </div>
                )}
              </div>
              <div className="mt-2 flex gap-4 text-xs text-gray-500">
                <span>Free: {freeCount}</span>
                <span>Pro: {proCount}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>All Stores</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : stores.length === 0 ? (
            <p className="text-sm text-gray-400">No stores found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wider text-gray-500">
                    <th className="pb-3 pr-4">Store</th>
                    <th className="pb-3 pr-4">Owner</th>
                    <th className="pb-3 pr-4">Plan</th>
                    {/* <th className="pb-3 pr-4">Status</th> */}
                    <th className="pb-3 pr-4">Domains</th>
                    <th className="pb-3 pr-4">Created</th>
                    <th className="pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map((s) => (
                    <tr key={s.id} className="border-b border-gray-50">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-gray-900">{s.name}</p>
                        <p className="font-mono text-xs text-gray-400">
                          {s.public_key.slice(0, 20)}...
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-gray-700">{s.owner_name}</p>
                        <p className="text-xs text-gray-400">
                          {s.owner_email}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <PlanBadge plan={s.plan} />
                      </td>
                      {/* <td className="py-3 pr-4">
                        <StatusBadge status={s.subscription_status} />
                      </td> */}
                      <td className="py-3 pr-4 text-gray-600">
                        {s.domain_count}
                      </td>
                      <td className="py-3 pr-4 text-gray-500">
                        {new Date(s.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={acting === s.id}
                            onClick={() => togglePlan(s.id, s.plan)}
                          >
                            {s.plan === "PRO"
                              ? "Downgrade"
                              : "Upgrade"}
                          </Button>
                          {/* {s.subscription_status !== "ACTIVE" && (
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={acting === s.id}
                              onClick={() => setStatus(s.id, "ACTIVE")}
                            >
                              Activate
                            </Button>
                          )}
                          {s.subscription_status !== "PAUSED" && (
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={acting === s.id}
                              onClick={() => setStatus(s.id, "PAUSED")}
                            >
                              Pause
                            </Button>
                          )}
                          {s.subscription_status !== "CANCELED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={acting === s.id}
                              onClick={() => setStatus(s.id, "CANCELED")}
                              className="text-red-600 hover:text-red-800"
                            >
                              Cancel
                            </Button>
                          )} */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {total > limit && (
            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => setOffset(Math.max(0, offset - limit))}
                disabled={offset === 0}
                className="text-sm text-gray-600 hover:text-gray-900 disabled:text-gray-300"
              >
                Previous
              </button>
              <span className="text-xs text-gray-500">
                {offset + 1}\u2013{Math.min(offset + limit, total)} of {total}
              </span>
              <button
                onClick={() => setOffset(offset + limit)}
                disabled={offset + limit >= total}
                className="text-sm text-gray-600 hover:text-gray-900 disabled:text-gray-300"
              >
                Next
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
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

function StatusBadge(props: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: "bg-green-50 text-green-700",
    active: "bg-green-50 text-green-700",
    PAUSED: "bg-yellow-50 text-yellow-700",
    paused: "bg-yellow-50 text-yellow-700",
    CANCELED: "bg-red-50 text-red-700",
    disabled: "bg-red-50 text-red-700",
  };
  return (
    <span
      className={`rounded px-2 py-0.5 text-xs font-medium ${map[props.status] ?? "bg-gray-100 text-gray-600"}`}
    >
      {props.status}
    </span>
  );
}
