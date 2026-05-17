"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";

import { AuthLayout } from "~/app/_components/auth-layout";

type Mode = "shopper" | "store";

export default function SignupPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("shopper");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function isValidDomain(domain: string) {
      const regex = /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
      return regex.test(domain);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const name = (form.get("name") as string).trim();
    const email = (form.get("email") as string).trim();
    const password = form.get("password") as string;

    
    

    try {
      if (mode === "store") {
        const domain = (form.get("domain") as string).trim();
        if (!isValidDomain(domain)) {
          setError("Please enter a valid domain (e.g. mystore.com)");
          setLoading(false);
          return;
        }
      }

      const signupRes = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role: mode === "store" ? "OWNER" : "SHOPPER" }),
      });
      const signupData = (await signupRes.json()) as { error?: string };
      if (!signupRes.ok) {
        setError(signupData.error ?? "Signup failed");
        return;
      }

      if (mode === "store") {
        const storeName = (form.get("store-name") as string).trim();
        const domain = (form.get("domain") as string).trim();

        const storeRes = await fetch("/api/store/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: storeName, domain }),
        });
        const storeData = (await storeRes.json()) as { error?: string };
        if (!storeRes.ok) {
          setError(storeData.error ?? "Store creation failed");
          return;
        }

        router.push("/store/dashboard");
      } else {
        router.push("/onboarding/camera");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <AuthLayout
      heading="Create your account"
      subheading={
        mode === "shopper"
          ? "Get your Size Fingerprint and shop with confidence."
          : "Set up Z-Mall fit scoring for your fashion store."
      }
    >
      {/* Mode switcher */}
      <div className="mb-6 flex rounded-lg border border-sand bg-white p-1">
        <button
          type="button"
          onClick={() => {
            setMode("shopper");
            setError(null);
          }}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "shopper"
              ? "bg-navy text-white"
              : "text-slate hover:text-navy"
          }`}
        >
          Shopper
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("store");
            setError(null);
          }}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            mode === "store"
              ? "bg-navy text-white"
              : "text-slate hover:text-navy"
          }`}
        >
          Store Owner
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="name"
          name="name"
          label="Full name"
          type="text"
          placeholder="Enter your full name"
          autoComplete="name"
          required
        />
        <Input
          id="email"
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <Input
          id="password"
          name="password"
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          required
          minLength={8}
        />

        {mode === "store" && (
          <>
            <hr className="border-sand" />
            <Input
              id="store-name"
              name="store-name"
              label="Store name"
              type="text"
              placeholder="Enter your store name"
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
          </>
        )}

        {error && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className="mt-2 w-full" disabled={loading}>
          {loading
            ? "Creating…"
            : mode === "store"
              ? "Create Store Account"
              : "Create Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-copper hover:text-copper-hover"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}