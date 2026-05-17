"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { cn } from "@zmall/ui";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: DashIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
  { href: "/admin/stores", label: "Stores", icon: StoresIcon },
  { href: "/admin/upgrade-requests", label: "Upgrade Requests", icon: UpgradeIcon, badge: true },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: SubIcon },
  { href: "/admin/feedback", label: "Feedback", icon: ChatIcon },
  { href: "/admin/accuracy", label: "Accuracy", icon: TargetIcon },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export function AdminLayout(props: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [upgradeCount, setUpgradeCount] = useState(0);

  useEffect(() => {
    void fetch("/api/admin/upgrade-requests")
      .then((r) => r.ok ? r.json() : null)
      .then((d: { requests: unknown[] } | null) => {
        if (d) setUpgradeCount(d.requests.length);
      })
      .catch(() => null);
  }, [pathname]);
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    void fetch("/api/admin/me")
      .then((r) => {
        if (!r.ok) {
          router.push("/admin/login");
          return null;
        }
        return r.json();
      })
      .then((d: { admin?: { name?: string } } | null) => {
        if (d?.admin?.name) setAdminName(d.admin.name);
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 flex-col border-r border-red-200 bg-red-950 lg:flex">
        <div className="flex h-16 items-center px-5">
          <span className="text-base font-bold tracking-tight text-white">
            Z-Mall Admin
          </span>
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
                    ? "bg-red-800 text-white"
                    : "text-red-200 hover:bg-red-900 hover:text-white",
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && upgradeCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                    {upgradeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-red-800 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-800 text-xs font-semibold text-white">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-red-100">
                {adminName}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-red-300 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 bg-gray-50">
        <header className="flex h-16 items-center justify-between border-b border-gray-200 px-6 lg:hidden">
          <span className="text-sm font-bold text-red-950">Z-Mall Admin</span>
          <button
            onClick={handleLogout}
            className="text-xs text-red-600 hover:text-red-800"
          >
            Logout
          </button>
        </header>

        <div className="mx-auto max-w-6xl px-6 py-8">{props.children}</div>
      </main>
    </div>
  );
}

function DashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="5" r="3" />
      <path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" strokeLinecap="round" />
    </svg>
  );
}

function UpgradeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 12V4M4.5 7.5 8 4l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 13h12" strokeLinecap="round" />
    </svg>
  );
}

function StoresIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 6l1-4h10l1 4M2 6v8h12V6M6 14V9h4v5" strokeLinejoin="round" />
    </svg>
  );
}

function SubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3" width="12" height="10" rx="1.5" />
      <path d="M2 7h12" />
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

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="6.5" />
      <circle cx="8" cy="8" r="3.5" />
      <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />
      <path d="M8 1.5V4M8 12v2.5M1.5 8H4M12 8h2.5" strokeLinecap="round" />
    </svg>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {/* Chat bubble */}
      <path
        d="M3 4.5C3 3.12 4.12 2 5.5 2h5C11.88 2 13 3.12 13 4.5v3C13 8.88 11.88 10 10.5 10H8l-3 3v-3H5.5C4.12 10 3 8.88 3 7.5v-3Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Message lines */}
      <path
        d="M5.5 5.5h5M5.5 7.5h3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
