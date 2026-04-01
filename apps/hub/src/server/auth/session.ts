import { prisma } from "~/server/db/client";

import { getSessionToken, verifyToken } from "./jwt";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = await getSessionToken();
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null; 

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  return user;
}
export async function getCurrentUserScore(token : string): Promise<SessionUser | null> {
 
  const payload = await verifyToken(token);
  if (!payload) return null; 

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  return user;
}
