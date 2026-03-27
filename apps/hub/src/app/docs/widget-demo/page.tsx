import Link from "next/link";

import { Button } from "@zmall/ui/button";
import { Logo } from "@zmall/ui/logo";

import { WidgetDemoEmbed } from "./widget-embed";

export default function WidgetDemoPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Minimal header */}
      <header className="border-b border-sand bg-ivory">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link href="/docs">
            <Button variant="ghost" size="sm">
              Back to Docs
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="font-display text-3xl font-bold text-navy">
          Widget Demo
        </h1>
        <p className="mt-2 text-sm text-slate">
          This page simulates a fashion store product page with the Z-Mall
          widget embedded via Shadow DOM. No network calls are made — all data
          is placeholder.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Fake PDP */}
          <div className="flex flex-col gap-6">
            <div className="aspect-[3/4] w-full max-w-md rounded-xl bg-stone-100" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
                ACME Fashion
              </p>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">
                Classic Denim Jacket — Indigo
              </h2>
              <p className="mt-2 text-xl font-semibold text-stone-800">
                $149.00
              </p>
              <p className="mt-4 text-sm leading-relaxed text-stone-500">
                A timeless indigo denim jacket with a modern fit. Made from
                premium 100% cotton denim with a slight stretch for comfort.
                Features classic chest pockets and antique brass buttons.
              </p>
              <div className="mt-4 flex gap-2">
                {["XS", "S", "M", "L", "XL"].map((s) => (
                  <span
                    key={s}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-sm font-medium text-stone-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <button className="mt-6 h-12 w-full max-w-xs rounded-xl bg-stone-900 text-sm font-semibold text-white">
                Add to Cart
              </button>
            </div>
          </div>

          {/* Widget embed area */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <WidgetDemoEmbed />
          </aside>
        </div>
      </main>
    </div>
  );
}
