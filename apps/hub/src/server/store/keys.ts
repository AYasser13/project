import { randomBytes } from "crypto";

export function generatePublicKey(): string {
  return `pk_live_${randomBytes(16).toString("hex")}`;
}
