"use client";

import { useCallback, useEffect, useState } from "react";
import { DeleteAccountButton } from "./_components/deleteButton";
import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

interface StoreData {
  id: string;
  name: string;
  public_key: string;
  created_at: string;
  domains: { id: string; domain: string }[];
  integration_settings: {
    theme: string;
    placement: string;
  } | null;
}

export default function SettingsPage() {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const fetchStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store/me");
      if (res.ok) {
        const data = (await res.json()) as StoreData;
        setStore(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStore();
  }, [fetchStore]);

  async function handleSaveAppearance(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!store) return;
    setSaving(true);
    setMsg(null);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/store/integration-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url_pattern: store.integration_settings?.placement ? null : null,
          title_selector: null,
          price_selector: null,
          size_selector: null,
          color_selector: null,
          theme: form.get("theme") as string,
          placement: form.get("placement") as string,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (res.ok) {
        setMsg("Appearance saved");
        void fetchStore();
      } else {
        setMsg(data.error ?? "Failed to save");
      }
    } catch {
      setMsg("Network error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate">
        Loading…
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate">
        No store found.
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-navy">
        Store Settings
      </h1>
      <p className="mt-1 text-sm text-slate">
        Manage your store profile and widget configuration.
      </p>

      {msg && (
        <p className="mt-4 rounded-lg border border-sand bg-ivory px-4 py-2 text-sm text-navy">
          {msg}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-6">
        {/* Store profile */}
        <Card>
          <CardHeader>
            <CardTitle>Store Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <Row label="Store name" value={store.name} />
              <Row
                label="Domains"
                value={
                  store.domains.map((d) => d.domain).join(", ") || "None"
                }
              />
              <Row
                label="Created"
                value={new Date(store.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Widget appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Widget Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSaveAppearance}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Theme mode
                </label>
                <select
                  name="theme"
                  defaultValue={store.integration_settings?.theme ?? "auto"}
                  className="h-11 rounded-lg border border-sand bg-input px-4 text-sm text-foreground focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
                >
                  <option value="auto">Auto (match store theme)</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="brand">Brand color</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">
                  Placement
                </label>
                <select
                  name="placement"
                  defaultValue={
                    store.integration_settings?.placement ?? "pdp"
                  }
                  className="h-11 rounded-lg border border-sand bg-input px-4 text-sm text-foreground focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/20"
                >
                  <option value="pdp">Product detail page</option>
                  <option value="cart">Cart page</option>
                </select>
              </div>
              <div className="pt-2">
                <Button size="sm" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save Appearance"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* API keys */}
        <Card>
          <CardHeader>
            <CardTitle>API Keys</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-lg border border-sand px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-navy">Store ID</p>
                  <p className="font-mono text-xs text-slate">{store.id}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void navigator.clipboard.writeText(store.id)}
                >
                  Copy
                </Button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sand px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-navy">Public Key</p>
                  <p className="font-mono text-xs text-slate">
                    {store.public_key}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    void navigator.clipboard.writeText(store.public_key)
                  }
                >
                  Copy
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate">
              Deleting your store will remove all data, disable the widget, and
              cannot be undone.
            </p>
            <div className="mt-4">
              <DeleteAccountButton storeId={store.id} />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Row(props: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-sand py-2 last:border-0">
      <span className="text-sm font-medium text-navy">{props.label}</span>
      <span className="text-sm text-slate">{props.value}</span>
    </div>
  );
}
