"use client";

import { useEffect, useState } from "react";

import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

interface UpgradeRequestRow {
  id: string;
  store_id: string;
  store_name: string;
  owner_name: string;
  owner_email: string;
  current_plan: string;
  created_at: string;
}

export default function AdminUpgradeRequestsPage() {
  const [requests, setRequests] = useState<UpgradeRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    void fetch("/api/admin/upgrade-requests")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { requests: UpgradeRequestRow[] } | null) => {
        if (d) setRequests(d.requests);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleUpgrade = async (row: UpgradeRequestRow) => {
    setActing(row.id);
    try {
      // 1. Upgrade plan
      const res = await fetch(`/api/admin/stores/${row.store_id}/plan`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "PRO" }),
      });
      if (!res.ok) return;

      // 2. Delete the request log
      await fetch(`/api/admin/upgrade-requests/${row.id}`, { method: "DELETE" });

      load();
    } finally {
      setActing(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActing(id);
    try {
      await fetch(`/api/admin/upgrade-requests/${id}`, { method: "DELETE" });
      load();
    } finally {
      setActing(null);
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Upgrade Requests</h1>
          <p className="mt-1 text-sm text-gray-500">
            Store owners requesting a plan upgrade to PRO.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
          {requests.length} pending
        </span>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <svg className="h-10 w-10 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-sm font-medium text-gray-500">No pending upgrade requests.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wider text-gray-500">
                    <th className="pb-3 pr-6">Store</th>
                    <th className="pb-3 pr-6">Owner</th>
                    <th className="pb-3 pr-6">Current Plan</th>
                    <th className="pb-3 pr-6">Requested</th>
                    <th className="pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {requests.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="py-4 pr-6">
                        <p className="font-semibold text-gray-900">{row.store_name}</p>
                        <p className="font-mono text-xs text-gray-400">{row.store_id.slice(0, 16)}…</p>
                      </td>
                      <td className="py-4 pr-6">
                        <p className="text-gray-800">{row.owner_name}</p>
                        <p className="text-xs text-gray-400">{row.owner_email}</p>
                      </td>
                      <td className="py-4 pr-6">
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                          {row.current_plan}
                        </span>
                      </td>
                      <td className="py-4 pr-6 text-gray-500">
                        {new Date(row.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            disabled={acting === row.id}
                            onClick={() => handleUpgrade(row)}
                            className="bg-amber-600 text-white hover:bg-amber-700"
                          >
                            {acting === row.id ? "Upgrading…" : "Upgrade to PRO"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={acting === row.id}
                            onClick={() => handleDelete(row.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
