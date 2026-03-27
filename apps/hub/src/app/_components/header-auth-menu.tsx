"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@zmall/ui/button";

export function HeaderAuthMenu(props: { userName: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/profile">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-copper text-xs font-semibold text-white">
          {props.userName.charAt(0).toUpperCase()}
        </span>
      </Link>
      <Button variant="ghost" size="sm" onClick={handleLogout}>
        Log out
      </Button>
    </div>
  );
}
