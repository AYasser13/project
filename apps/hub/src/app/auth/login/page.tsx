"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Input } from "@zmall/ui/input";

import { AuthLayout } from "~/app/_components/auth-layout";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect"); // store page URL

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // True while we check if the user is already authenticated on mount.
  // Prevents the login form from flashing before the auto-redirect fires.
  const [checking, setChecking] = useState(!!redirectTo);

  // If the user is already authenticated and arrived here from a widget
  // feedback-button redirect, skip the form entirely: generate a token and
  // send them straight back to the store page with it in the URL.
  useEffect(() => {
    if (!redirectTo) return;

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data: { user?: { id?: string } } | null) => {
        if (!data?.user?.id) {
          setChecking(false);
          return;
        }

        try {
          const tokenRes = await fetch("/api/feedback/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          const tokenData = (await tokenRes.json()) as { token?: string };

          const returnUrl = new URL(decodeURIComponent(redirectTo));
          if (tokenData.token) {
            returnUrl.searchParams.set("zm_feedback_token", tokenData.token);
          }
          window.location.href = returnUrl.toString();
        } catch {
          // URL parse failed or token call failed — redirect without token
          try {
            window.location.href = decodeURIComponent(redirectTo);
          } catch {
            setChecking(false);
          }
        }
      })
      .catch(() => setChecking(false));
  }, [redirectTo]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }

      const userRes = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });

      if (!userRes.ok) {
        setError("Could not read user role.");
        return;
      }

      const user = (await userRes.json()) as { role?: string; name?: string; email?: string };
      const role = String(user.role ?? "").trim().toUpperCase();

      // if came from widget on a store page, go back there with a token
      if (redirectTo) {
  try {
    const tokenRes = await fetch("/api/feedback/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const tokenData = (await tokenRes.json()) as { token?: string };

    const returnUrl = new URL(decodeURIComponent(redirectTo));
    if (tokenData.token) {
      returnUrl.searchParams.set("zm_feedback_token", tokenData.token);
    }
    window.location.href = returnUrl.toString();
    return;
  } catch {
    // if URL parsing fails, redirect to default
    if (role === "OWNER") {
      router.push("/store/dashboard");
    } else {
      router.push("/profile");
    }
    router.refresh();
    return;
  }
}

      // normal login flow
      if (role === "OWNER") {
        router.push("/store/dashboard");
      } else {
        router.push("/profile");
      }

      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return null;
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
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>

      <div className="mt-6 flex flex-col items-center gap-2">
        <p className="text-center text-sm text-slate">
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-copper hover:text-copper-hover"
          >
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}