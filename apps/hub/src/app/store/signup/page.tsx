"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";

import { AuthLayout } from "~/app/_components/auth-layout";

export default function StoreSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function isValidDomain(domain: string) {
    const regex = /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
    return regex.test(domain);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const name = (form.get("store-name") as string).trim();
    const domain = (form.get("domain") as string).trim();

    if (!isValidDomain(domain)) {
      setError("Please enter a valid domain (e.g. mystore.com)");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/store/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, domain }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to create store");
        setLoading(false);
        return;
      }

      router.push("/store/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      heading="Register your store"
      subheading="Set up Z-Mall fit scoring for your fashion store."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Input
          id="store-name"
          name="store-name"
          label="Store name"
          type="text"
          placeholder="My Fashion Store"
          required
        />
        <Input
          id="domain"
          name="domain"
          label="Store domain"
          type="text"
          placeholder="mystore.com"
          required
          pattern="^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$"
        />
        <Button type="submit" className="mt-2 w-full" disabled={loading}>
          {loading ? "Creating…" : "Create Store Account"}
        </Button>
      </form>

      <div className="mt-6 flex flex-col items-center gap-2">
        <p className="text-center text-sm text-slate">
          Already have a store?{" "}
          <Link
            href="/store/dashboard"
            className="font-medium text-copper hover:text-copper-hover"
          >
            Go to dashboard
          </Link>
        </p>
        <p className="text-center text-sm text-slate">
          Not a store owner?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-copper hover:text-copper-hover"
          >
            Sign up as Shopper
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
