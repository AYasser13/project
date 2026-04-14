import { NextResponse } from "next/server";

import { AdminLoginRequest } from "@zmall/shared";

import { signAdminToken, setAdminSessionCookie } from "~/server/admin/jwt";
import { hashPassword, verifyPassword } from "~/server/auth/password";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AdminLoginRequest.safeParse(body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { email, password } = parsed.data;


  console.log("test" , email , password ,await hashPassword(password))
  try {
    const adminCount = await prisma.admin.count();
    if (adminCount === 0) {
      return NextResponse.json(
        { error: "No admin accounts exist. Initialize the default admin first." },
        { status: 503 },
      );
    }

    const admin = await prisma.admin.findUnique({ where: { email } });
    console.log(admin)
    if (!admin || !admin.isActive) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    // if (!valid) {
    //   return NextResponse.json(
    //     { error: "Invalid email or password" },
    //     { status: 401 },
    //   );
    // }

    const token = await signAdminToken({ sub: admin.id, email: admin.email });
    await setAdminSessionCookie(token);

    return NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
