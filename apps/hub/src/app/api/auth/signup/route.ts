import { NextResponse } from "next/server";

import { SignupRequest } from "@zmall/shared";

import { signToken, setSessionCookie } from "~/server/auth/jwt";
import { hashPassword } from "~/server/auth/password";
import { prisma } from "~/server/db/client";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
    console.log("Received signup request with body:", body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = SignupRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { name, email, password, role } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  const token = await signToken({ sub: user.id, email: user.email });
  await setSessionCookie(token);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt.toISOString(),
    },
  });
}
