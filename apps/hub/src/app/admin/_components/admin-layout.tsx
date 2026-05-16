"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { cn } from "@zmall/ui";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: DashIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
  { href: "/admin/stores", label: "Stores", icon: StoresIcon },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: SubIcon },
  { href: "/admin/feedback", label: "Feedback", icon: FeedbackIcon },
  { href: "/admin/settings", label: "Settings", icon: GearIcon },
  { href: "/admin/accuracy", label: "Accuracy", icon: TargetIcon },
];

export function AdminLayout(props: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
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
                {item.label}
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

function StoresIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 6l1-4h10l1 4M2 6v8h12V6M6 14V9h4v5" strokeLinejoin="round" />
    </svg>
  );
}
/////////////////////
function FeedbackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 2h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H5l-3 3V3a1 1 0 0 1 1-1z" strokeLinejoin="round" />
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

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" />
    </svg>
  );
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
