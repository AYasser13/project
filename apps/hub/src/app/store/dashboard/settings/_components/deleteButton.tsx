"use client";

import { useState } from "react";

import { Button } from "@zmall/ui/button";

type State = "idle" | "confirming" | "loading" | "error";

export function DeleteAccountButton({ storeId }: { storeId: string }) {
  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleConfirm() {
    setState("loading");
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/store/${storeId}`, { method: "DELETE" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(body.error ?? "Something went wrong. Please try again.");
        setState("error");
        return;
      }
      window.location.href = "/";
    } catch {
      setErrorMsg("Network error. Please try again.");
      setState("error");
    }
  }

  if (state === "confirming" || state === "loading" || state === "error") {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-destructive">
          Are you sure? This will permanently delete your account and all data.
        </p>
        {state === "error" && errorMsg && (
          <p className="text-sm text-destructive">{errorMsg}</p>
        )}
        <div className="flex gap-2">
          <Button
            variant="destructive"
            size="sm"
            disabled={state === "loading"}
            onClick={handleConfirm}
          >
            {state === "loading" ? "Deleting…" : "Yes, delete my account"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={state === "loading"}
            onClick={() => {
              setState("idle");
              setErrorMsg(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={() => setState("confirming")}
    >
      Delete Account
    </Button>
  );
}
