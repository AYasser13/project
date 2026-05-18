"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";

import { cn } from "@zmall/ui";
import { Logo } from "@zmall/ui/logo";

const navItems = [
  { href: "/store/dashboard", label: "Overview", icon: OverviewIcon },
  {
    href: "/store/dashboard/integration",
    label: "Integration",
    icon: IntegrationIcon,
  },
  {
    href: "/store/dashboard/analytics",
    label: "Analytics",
    icon: AnalyticsIcon,
  },
  {
    href: "/store/dashboard/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
];



export function DashboardLayout(props: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [storeName, setStoreName] = useState("Store");
  const router = useRouter();

  useEffect(() => {
    void fetch("/api/store/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { name?: string } | null) => {
        if (d?.name) setStoreName(d.name);
      });
  }, []);

  async function handleLogout() {
    

    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-6">
          <Link href="/store/dashboard">
            <Logo size="sm" className="text-beige" />
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-white"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4 flex items-center justify-between pr-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-white">
              {storeName.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">
                {storeName}
              </span>
            </div>
            
          </div>
          <div className="flex flex-col">
              <span className="text-sm font-medium hover:cursor-pointer text-red-700 hover:text-red-600 transition" onClick={handleLogout}>
                Logout
              </span>
            </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-ivory">
        {/* Mobile header */}
        <header className="flex h-16 items-center justify-between border-b border-sand px-6 lg:hidden">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <span className="text-sm font-medium text-slate">Dashboard</span>
        </header>

        <div className="mx-auto max-w-5xl px-6 py-8">{props.children}</div>
      </main>
    </div>
  );
}

function OverviewIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  );
}

function IntegrationIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M2 4h12M2 8h12M2 12h8" strokeLinecap="round" />
    </svg>
  );
}

function AnalyticsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M2 14V9M6 14V6M10 14V8M14 14V3" strokeLinecap="round" />
    </svg>
  );
}

function SettingsIcon({ className }: { className?: string }) {
 return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        d="M6.5 1.5h3l.5 1.5a4.5 4.5 0 0 1 1.1.65l1.55-.4 1.5 2.6-1.2 1.1a4.6 4.6 0 0 1 0 1.1l1.2 1.1-1.5 2.6-1.55-.4A4.5 4.5 0 0 1 10 12l-.5 1.5h-3L6 12a4.5 4.5 0 0 1-1.1-.65l-1.55.4-1.5-2.6 1.2-1.1a4.6 4.6 0 0 1 0-1.1l-1.2-1.1 1.5-2.6 1.55.4A4.5 4.5 0 0 1 6 3.5Z"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="7.5" r="2" />
    </svg>
 )
}