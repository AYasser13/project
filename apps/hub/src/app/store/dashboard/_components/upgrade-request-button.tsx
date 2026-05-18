"use client";

import { useEffect, useState } from "react";

export function UpgradeRequestButton() {
  const [status, setStatus] = useState<"idle" | "pending" | "loading" | "done">("loading");

  useEffect(() => {
    void fetch("/api/store/upgrade-requests")
      .then((r) => r.json())
      .then((d: { pending?: boolean }) => {
        setStatus(d.pending ? "pending" : "idle");
      })
      .catch(() => setStatus("idle"));
  }, []);

  const handleRequest = async () => {
    setStatus("loading");
    try {
      const res = await fetch("/api/store/upgrade-requests", { method: "POST" });
      if (res.ok) {
        setStatus("pending");
      } else {
        setStatus("idle");
      }
    } catch {
      setStatus("idle");
    }
  };

  if (status === "loading") {
    return (
      <div className="h-8 w-48 animate-pulse rounded-lg bg-sand" />
    );
  }

  if (status === "done" || status === "pending") {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
        <span className="text-amber-500">
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm.75 4a.75.75 0 0 0-1.5 0v3.25l-1.5 1.5a.75.75 0 1 0 1.06 1.06l1.75-1.75A.75.75 0 0 0 8.75 8.5V5Z" />
          </svg>
        </span>
        <p className="text-sm font-medium text-amber-800">
          Upgrade request sent — your admin will review it shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-copper/30 bg-copper/5 p-3">
      <p className="text-sm text-copper">
        Unlock full analytics, branding removal, and more with the PRO plan.
      </p>
      <button
        onClick={handleRequest}
        className="self-start rounded-lg bg-copper px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-copper/90 active:scale-[0.98]"
      >
        Request Upgrade to PRO
      </button>
    </div>
  );
}
