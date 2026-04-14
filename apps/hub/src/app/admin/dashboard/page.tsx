"use client";

import { useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import type { AdminDashboardStatsType, AdminUserRowType, AdminStoreRowType } from "@zmall/shared";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStatsType | null>(null);
  const [recentUsers, setRecentUsers] = useState<AdminUserRowType[]>([]);
  const [recentStores, setRecentStores] = useState<AdminStoreRowType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, usersRes, storesRes] = await Promise.all([
          fetch("/api/admin/stats"),
          fetch("/api/admin/users?limit=5"),
          fetch("/api/admin/stores?limit=5"),
        ]);

        if (statsRes.ok) {
          setStats((await statsRes.json()) as AdminDashboardStatsType);
        }
        if (usersRes.ok) {
          const d = (await usersRes.json()) as { users: AdminUserRowType[] };
          setRecentUsers(d.users);
        }
        if (storesRes.ok) {
          const d = (await storesRes.json()) as { stores: AdminStoreRowType[] };
          setRecentStores(d.stores);
        }
      } catch {
        // safe fallback
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">
        Platform overview and recent activity.
      </p>

      {loading ? (
        <p className="mt-8 text-sm text-gray-400">Loading...</p>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total Users" value={stats?.total_users ?? 0} />
            <StatCard label="Total Stores" value={stats?.total_stores ?? 0} />
            <StatCard label="Active Stores" value={stats?.active_stores ?? 0} color="text-green-700" />
            <StatCard label="Paused Stores" value={stats?.paused_stores ?? 0} color="text-yellow-700" />
            <StatCard label="Disabled Stores" value={stats?.disabled_stores ?? 0} color="text-red-700" />
            <StatCard label="Users with Profile" value={stats?.users_with_profile ?? 0} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
              </CardHeader>
              <CardContent>
                {recentUsers.length === 0 ? (
                  <p className="text-sm text-gray-400">No users yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {recentUsers.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between border-b border-gray-100 py-2 last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                        <div className="flex gap-2">
                          {u.has_body_profile && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-700">
                              Profile
                            </span>
                          )}
                          {u.has_store && (
                            <span className="rounded bg-purple-50 px-1.5 py-0.5 text-xs text-purple-700">
                              Store
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Stores</CardTitle>
              </CardHeader>
              <CardContent>
                {recentStores.length === 0 ? (
                  <p className="text-sm text-gray-400">No stores yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {recentStores.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between border-b border-gray-100 py-2 last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{s.name}</p>
                          <p className="text-xs text-gray-500">{s.owner_email}</p>
                        </div>
                        <StatusBadge status={s.subscription_status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function StatCard(props: { label: string; value: number; color?: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
          {props.label}
        </p>
        <p className={`mt-2 text-2xl font-bold ${props.color ?? "text-gray-900"}`}>
          {props.value}
        </p>
      </CardContent>
    </Card>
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
