import { prisma } from "~/server/db/client";

import { getAdminSessionToken, verifyAdminToken } from "./jwt";

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
}

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  const token = await getAdminSessionToken();
  if (!token) return null;

  const payload = await verifyAdminToken(token);
  if (!payload) return null;

  const admin = await prisma.admin.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, isActive: true },
  });

  if (!admin || !admin.isActive) return null;
  return admin;
}
