"use client";

import { Button } from "@zmall/ui/button";

export function DeleteAccountButton({ id }: { id: string }) {
  async function handleDelete() {
    await fetch("/api/profile/delete", { method: "DELETE" });
    console.log(`Delete account with id: ${id}`);
  }

  return (
    <Button variant="destructive" size="sm" onClick={handleDelete}>
      Delete Account
    </Button>
  );
}
