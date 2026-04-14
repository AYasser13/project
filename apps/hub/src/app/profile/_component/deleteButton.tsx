"use client";
import { Button } from "@zmall/ui/button"

export function DeleteAccountButton () {
  return (
    <Button variant="destructive" size="sm" onClick={() => console.log("delete")}>
      Delete Account
    </Button>
  );
}