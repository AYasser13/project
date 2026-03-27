import Link from "next/link";

import { Logo } from "@zmall/ui/logo";
import { Button } from "@zmall/ui/button";

import { getCurrentUser } from "~/server/auth/session";

import { HeaderAuthMenu } from "./header-auth-menu";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-sand bg-ivory/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo size="sm" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/docs"
            className="text-sm font-medium text-slate transition-colors hover:text-navy"
          >
            Docs
          </Link>
          <Link
            href="/store/signup"
            className="text-sm font-medium text-slate transition-colors hover:text-navy"
          >
            For Stores
          </Link>
        </nav>

        {user ? (
          <HeaderAuthMenu userName={user.name} />
        ) : (
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
