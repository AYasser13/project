import Link from "next/link";

import { Logo } from "@zmall/ui/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-sand bg-ivory">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="flex flex-col gap-4">
            <Logo size="md" />
            <p className="text-sm leading-relaxed text-slate">
              Fit-aware scoring for fashion stores. Reduce returns, boost
              confidence.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-navy">Product</h4>
            <Link
              href="/docs"
              className="text-sm text-slate hover:text-copper"
            >
              Documentation
            </Link>
            <Link
              href="/store/signup"
              className="text-sm text-slate hover:text-copper"
            >
              For Stores
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-navy">Shoppers</h4>
            <Link
              href="/auth/signup"
              className="text-sm text-slate hover:text-copper"
            >
              Create Account
            </Link>
            <Link
              href="/auth/login"
              className="text-sm text-slate hover:text-copper"
            >
              Sign In
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-navy">Legal</h4>
            <span className="text-sm text-slate">Privacy Policy</span>
            <span className="text-sm text-slate">Terms of Service</span>
          </div>
        </div>

        <div className="mt-12 border-t border-sand pt-8 text-center text-xs text-slate">
          &copy; {new Date().getFullYear()} Z-Mall. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
