"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";

import { AuthLayout } from "~/app/_components/auth-layout";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/profile";
  const redirect_url = searchParams.get("redirect_url");
  console.log("from front" , redirect_url)
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = form.get("email") as string;
    const password = form.get("password") as string;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password , redirect : redirect_url ? redirect_url : "" }),
      });
      
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      if (redirect_url) {
        window.location.href=redirect_url
        return
      }
      router.push(redirect);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
        placeholder="Your password"
        autoComplete="current-password"
        required
      />

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="mt-2 w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign In"}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout
      heading="Welcome back"
      subheading="Sign in to your Z-Mall account."
    >
      <Suspense>
        <LoginForm />
      </Suspense>

      <div className="mt-6 flex flex-col items-center gap-2">
        <p className="text-center text-sm text-slate">
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-copper hover:text-copper-hover"
          >
            Sign up as Shopper
          </Link>
        </p>
        <p className="text-center text-sm text-slate">
          Own a store?{" "}
          <Link
            href="/store/signup"
            className="font-medium text-copper hover:text-copper-hover"
          >
            Register your store
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
