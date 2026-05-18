"use client";

import { useEffect, useState } from "react";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import type { AuditLogEntryType } from "@zmall/shared";

interface AdminEntry {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminSettingsPage() {
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntryType[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  // Password-edit state for inline editing
  const [editingPwId, setEditingPwId] = useState<string | null>(null);
  const [editPw, setEditPw] = useState("");

  const loadData = () => {
    setLoading(true);
    void Promise.all([
      fetch("/api/admin/admins").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/audit?limit=10").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([adminsData, auditData]: [{ admins: AdminEntry[] } | null, { logs: AuditLogEntryType[] } | null]) => {
        if (adminsData) setAdmins(adminsData.admins);
        if (auditData) setAuditLogs(auditData.logs);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch("/api/admin/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newEmail, name: newName }),
    });

    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) {
      setError(data.error ?? "Failed to add admin");
      return;
    }

    setSuccess(data.message ?? "Admin added");
    setNewEmail("");
    setNewName("");
    setNewPassword("");
    loadData();
  };

  const toggleActive = async (adminId: string, currentlyActive: boolean) => {
    setActing(adminId);
    await fetch("/api/admin/admins", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_id: adminId, is_active: !currentlyActive }),
    });
    setActing(null);
    loadData();
  };

  const handleDelete = async (adminId: string) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;
    setActing(adminId);
    const res = await fetch("/api/admin/admins", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_id: adminId }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      alert(data.error ?? "Failed to delete");
    }
    setActing(null);
    loadData();
  };

  const handlePasswordUpdate = async (adminId: string) => {
    if (!editPw || editPw.length < 4) {
      alert("Password must be at least 4 characters");
      return;
    }
    setActing(adminId);
    const res = await fetch("/api/admin/admins", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_id: adminId, password: editPw }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      alert(data.error ?? "Failed to update password");
    }
    setActing(null);
    setEditingPwId(null);
    setEditPw("");
    loadData();
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <p className="mt-1 text-sm text-gray-500">
        Manage admin accounts and view the audit trail.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Admin Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-gray-400">Loading...</p>
            ) : admins.length === 0 ? (
              <p className="text-sm text-gray-400">No admins found.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {admins.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-col gap-2 border-b border-gray-100 py-3 last:border-0"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{a.name}</p>
                        <p className="text-xs text-gray-500">{a.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-medium ${
                            a.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {a.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => toggleActive(a.id, a.is_active)}
                        disabled={acting === a.id}
                        className="text-xs text-gray-500 underline hover:text-gray-800 disabled:opacity-50"
                      >
                        {a.is_active ? "Deactivate" : "Reactivate"}
                      </button>
                      <button
                        onClick={() => {
                          setEditingPwId(editingPwId === a.id ? null : a.id);
                          setEditPw("");
                        }}
                        className="text-xs text-blue-600 underline hover:text-blue-800"
                      >
                        {editingPwId === a.id ? "Cancel" : "Change password"}
                      </button>
                      <button
                        onClick={() => handleDelete(a.id)}
                        disabled={acting === a.id}
                        className="text-xs text-red-600 underline hover:text-red-800 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>

                    {editingPwId === a.id && (
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <Input
                            label="New password"
                            type="password"
                            value={editPw}
                            onChange={(e) => setEditPw(e.target.value)}
                          />
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={acting === a.id || editPw.length < 4}
                          onClick={() => handlePasswordUpdate(a.id)}
                        >
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4">
              <p className="text-sm font-medium text-gray-700">Add new admin</p>
              <Input
                label="Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              {success && <p className="text-sm text-green-600">{success}</p>}
              <Button type="submit" className="hover:bg-red-800 bg-red-700" variant="primary" size="sm">
                Add Admin
              </Button>
              <p className="text-xs text-gray-400">
                New admins are created with a default password (changeme123!). They should change it on first login.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit Log</CardTitle>
          </CardHeader>
          <CardContent>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-gray-400">No audit entries yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {auditLogs.map((l) => (
                  <div
                    key={l.id}
                    className="border-b border-gray-100 py-2 last:border-0"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {l.action}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(l.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {l.admin_email} on {l.target_type} {l.target_id.slice(0, 8)}...
                    </p>
                    {l.details && (
                      <p className="mt-0.5 text-xs text-gray-400">{l.details}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
