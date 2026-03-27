import Link from "next/link";

import { Card, CardContent } from "@zmall/ui/card";
import { Logo } from "@zmall/ui/logo";

import { CameraCapture } from "./_components/camera-capture";

export default function CameraOnboardingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      {/* Minimal header */}
      <header className="flex h-16 items-center justify-between border-b border-sand px-6">
        <Link href="/">
          <Logo size="sm" />
        </Link>
        <span className="text-sm font-medium text-slate">
          Step 1 of 2 — Size Fingerprint
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 gap-8 px-6 py-10 lg:items-start">
        {/* Camera viewport (client component) */}
        <CameraCapture />

        {/* Tips panel */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <Card>
            <CardContent className="flex flex-col gap-4 pt-6">
              <h3 className="font-display text-base font-semibold text-navy">
                Tips for a good scan
              </h3>
              <ul className="flex flex-col gap-3">
                {[
                  "Stand on a flat surface facing the camera",
                  "Wear form-fitting clothes (not baggy)",
                  "Ensure good, even lighting",
                  "Keep arms slightly away from your body",
                  "No images are stored — only measurements",
                ].map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2 text-sm text-slate"
                  >
                    <span className="mt-1 block h-1.5 w-1.5 shrink-0 rounded-full bg-copper" />
                    {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="mt-4 rounded-[14px] border border-sand bg-white p-4">
            <p className="text-xs leading-relaxed text-slate">
              <strong className="text-navy">Privacy:</strong> Z-Mall never
              stores photos or video. Only derived numeric measurements leave
              your device.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
