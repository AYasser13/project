// app/widget-demo/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@zmall/ui/button";
import { Logo } from "@zmall/ui/logo";

import { WidgetDemoEmbed } from "./widget-embed";

const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export default function WidgetDemoPage() {
  const [selectedSize, setSelectedSize] = useState<(typeof sizes)[number]>("M");

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-sand bg-ivory">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">
              Back to Main Page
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
          <div className="flex flex-col gap-6">
            <img
              src="/images/widget-demo-shirt.jpg"
              className="aspect-[3/4] w-full max-w-md rounded-xl bg-stone-100"
              alt="Widget demo shirt"
            />

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-400">
                A Brand
              </p>

              <h2 className="mt-1 text-2xl font-bold text-stone-900">
                Support Small Business T-Shirt — Black
              </h2>

              <p className="mt-2 text-xl font-semibold text-stone-800">
                1500 L.E
              </p>

              <p className="mt-4 text-sm leading-relaxed text-stone-500">
                A black graphic t-shirt with a clean oversized fit and a bold
                “Support Small Business” print on the chest. Made from Material
                Material Material for everyday comfort and easy styling.
              </p>

              <div className="mt-4 flex gap-2">
                {sizes.map((s) => {
                  const active = selectedSize === s;

                  return (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={[
                        "flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-medium transition-all duration-300 cursor-pointer",
                        active
                          ? "border-stone-900 bg-stone-900 text-white shadow-md"
                          : "border-stone-200 text-stone-700 hover:shadow-xl",
                      ].join(" ")}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>

              <button className="mt-6 h-12 w-full max-w-xs rounded-xl bg-stone-900 text-sm font-semibold text-white cursor-pointer hover:bg-gray-700 transition-all duration-400">
                Add to Cart
              </button>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <WidgetDemoEmbed selectedSize={selectedSize} />
          </aside>
        </div>
      </main>
    </div>
  );
}