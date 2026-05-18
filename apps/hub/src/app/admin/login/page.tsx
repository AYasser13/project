"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showInit, setShowInit] = useState(false);
  const [initMsg, setInitMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    console.log(email , password)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Login failed");
        if (res.status === 503) {
          setShowInit(true);
        }
        return;
      }

      router.push("/admin/dashboard");
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleInit = async () => {
    setInitMsg("");
    setError("");
    try {
      const res = await fetch("/api/admin/init", { method: "POST" });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setInitMsg(data.error ?? "Init failed");
        return;
      }
      setInitMsg(data.message ?? "Default admin created.");
      setEmail("admin@gmail.com");
      setPassword("admin");
      setShowInit(false);
    } catch {
      setInitMsg("Network error");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-red-950">Z-Mall Admin</h1>
          <p className="mt-1 text-sm text-gray-500">
            Sign in to the administration panel
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            className="border-red-200"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            className="border-red-200"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
          {initMsg && (
            <p className="text-sm text-green-600">{initMsg}</p>
          )}

          <Button className="bg-red-700 hover:bg-red-800" type="submit" variant="primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        {showInit && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-xs text-amber-800">
              No admin accounts exist yet. Click below to create the default
              admin account.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-2 w-full"
              onClick={handleInit}
            >
              Initialize Default Admin
            </Button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-gray-400">
          Admin access is restricted to registered admin accounts only.
        </p>
      </div>
      
    </div>
  );
}
