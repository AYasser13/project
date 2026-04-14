"use client";

import { useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import type { AdminUserRowType } from "@zmall/shared";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRowType[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    setLoading(true);
    void fetch(`/api/admin/users?limit=${limit}&offset=${offset}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { users: AdminUserRowType[]; total: number } | null) => {
        if (d) {
          setUsers(d.users);
          setTotal(d.total);
        }
      })
      .finally(() => setLoading(false));
  }, [offset]);

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="mt-1 text-sm text-gray-500">
            {total} registered user{total !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-gray-400">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-medium uppercase tracking-wider text-gray-500">
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Profile</th>
                    <th className="pb-3 pr-4">Store</th>
                    <th className="pb-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-gray-50">
                      <td className="py-3 pr-4 font-medium text-gray-900">{u.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                      <td className="py-3 pr-4">
                        {u.has_body_profile ? (
                          <span className="text-green-600">Yes</span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        {u.has_store ? (
                          <span className="text-purple-600">Yes</span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="py-3 text-gray-500">
                        {new Date(u.created_at).toLocaleDateString()}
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
                {offset + 1}–{Math.min(offset + limit, total)} of {total}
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
