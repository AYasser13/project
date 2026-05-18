"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@zmall/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";
import { Input } from "@zmall/ui/input";

interface Domain {
  id: string;
  domain: string;
  created_at: string;
}

interface StoreData {
  id: string;
  public_key: string;
  domains: Domain[];
  integration_settings: {
    url_pattern: string | null;
    title_selector: string | null;
    price_selector: string | null;
    size_selector: string | null;
    color_selector: string | null;
    theme: string;
    placement: string;
  } | null;
}

export default function IntegrationPage() {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [domainInput, setDomainInput] = useState("");
  const [domainSaving, setDomainSaving] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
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

  async function handleAddDomain() {
    if (!store || !domainInput.trim()) return;
    setDomainSaving(true);
    setMsg(null);

    const current = store.domains.map((d) => d.domain);
    const updated = [...current, domainInput.trim()];

    try {
      const res = await fetch("/api/store/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domains: updated }),
      });
      const data = (await res.json()) as {
        domains?: Domain[];
        error?: string;
      };
      if (res.ok && data.domains) {
        setStore((s) => (s ? { ...s, domains: data.domains! } : s));
        setDomainInput("");
        setMsg("Domain added");
      } else {
        setMsg(data.error ?? "Failed to add domain");
      }
    } catch {
      setMsg("Network error");
    } finally {
      setDomainSaving(false);
    }
  }

  async function handleRemoveDomain(domainToRemove: string) {
    if (!store) return;
    setDomainSaving(true);
    setMsg(null);

    const updated = store.domains
      .map((d) => d.domain)
      .filter((d) => d !== domainToRemove);

    if (updated.length === 0) {
      setMsg("At least one domain is required");
      setDomainSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/store/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domains: updated }),
      });
      const data = (await res.json()) as {
        domains?: Domain[];
        error?: string;
      };
      if (res.ok && data.domains) {
        setStore((s) => (s ? { ...s, domains: data.domains! } : s));
        setMsg("Domain removed");
      } else {
        setMsg(data.error ?? "Failed to remove domain");
      }
    } catch {
      setMsg("Network error");
    } finally {
      setDomainSaving(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSettingsSaving(true);
    setMsg(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      url_pattern: (form.get("url_pattern") as string) || null,
      title_selector: (form.get("title_selector") as string) || null,
      price_selector: (form.get("price_selector") as string) || null,
      size_selector: (form.get("size_selector") as string) || null,
      color_selector: (form.get("color_selector") as string) || null,
      theme: (form.get("theme") as string) || "auto",
      placement: (form.get("placement") as string) || "pdp",
    };

    try {
      const res = await fetch("/api/store/integration-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (res.ok) {
        setMsg("Settings saved");
        void fetchStore();
      } else {
        setMsg(data.error ?? "Failed to save settings");
      }
    } catch {
      setMsg("Network error");
    } finally {
      setSettingsSaving(false);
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

  const snippet = `<script
  src="https://cdn.z-mall.com/widget/v1/loader.js"
  data-store-id="${store.id}"
  data-public-key="${store.public_key}"
  data-theme="${store.integration_settings?.theme ?? "auto"}"
  data-placement="${store.integration_settings?.placement ?? "pdp"}">
</script>`;

  const settings = store.integration_settings;

  return (
    <>
      <h1 className="font-display text-2xl font-bold text-navy">
        Integration
      </h1>
      <p className="mt-1 text-sm text-slate">
        Install the Z-Mall widget on your store.
      </p>

      {msg && (
        <p className="mt-4 rounded-lg border border-sand bg-ivory px-4 py-2 text-sm text-navy">
          {msg}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-6">
        {/* Snippet */}
        <Card>
          <CardHeader>
            <CardTitle>Widget Snippet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate">
              Copy this snippet into the{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-navy">
                &lt;head&gt;
              </code>{" "}
              or before{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono text-navy">
                &lt;/body&gt;
              </code>{" "}
              of your product pages.
            </p>
            <div className="mt-4 overflow-hidden rounded-lg border border-sand bg-navy">
              <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-beige/90">
                <code>{snippet}</code>
              </pre>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                onClick={() => void navigator.clipboard.writeText(snippet)}
              >
                Copy Snippet
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Allowed domains */}
        <Card>
          <CardHeader>
            <CardTitle>Allowed Domains</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-slate">
              The widget will only load on these domains.
            </p>
            <div className="flex gap-3">
              <Input
                id="new-domain"
                placeholder="mystore.com"
                className="flex-1"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
              />
              <Button
                size="sm"
                variant="secondary"
                disabled={domainSaving}
                onClick={handleAddDomain}
              >
                Add
              </Button>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {store.domains.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-lg border border-sand px-4 py-2.5"
                >
                  <span className="text-sm text-navy">{d.domain}</span>
                  <button
                    onClick={() => handleRemoveDomain(d.domain)}
                    className="text-xs font-medium text-destructive hover:underline"
                    disabled={domainSaving}
                  >
                    Remove
                  </button>
                </div>
              ))}
              {store.domains.length === 0 && (
                <p className="text-xs text-slate">No domains added yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* URL patterns / selectors */}
        {/* <Card>
          <CardHeader>
            <CardTitle>URL Patterns &amp; Selectors</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate">
              Fine-tune which pages trigger the widget and where product data is
              extracted from.
            </p>
            <form onSubmit={handleSaveSettings} className="mt-4 flex flex-col gap-4">
              <Input
                id="url_pattern"
                name="url_pattern"
                label="Product URL pattern"
                placeholder="/products/*"
                defaultValue={settings?.url_pattern ?? ""}
              />
              <Input
                id="title_selector"
                name="title_selector"
                label="Title selector (CSS)"
                placeholder="h1.product-title"
                defaultValue={settings?.title_selector ?? ""}
              />
              <Input
                id="price_selector"
                name="price_selector"
                label="Price selector (CSS)"
                placeholder=".product-price"
                defaultValue={settings?.price_selector ?? ""}
              />
              <Input
                id="size_selector"
                name="size_selector"
                label="Size selector (CSS)"
                placeholder=".size-option"
                defaultValue={settings?.size_selector ?? ""}
              />
              <Input
                id="color_selector"
                name="color_selector"
                label="Color selector (CSS)"
                placeholder=".color-swatch"
                defaultValue={settings?.color_selector ?? ""}
              />

              <input
                type="hidden"
                name="theme"
                value={settings?.theme ?? "auto"}
              />
              <input
                type="hidden"
                name="placement"
                value={settings?.placement ?? "pdp"}
              />

              <div>
                <Button size="sm" type="submit" disabled={settingsSaving}>
                  {settingsSaving ? "Saving…" : "Save Settings"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card> */}
      </div>
    </>
  );
}
