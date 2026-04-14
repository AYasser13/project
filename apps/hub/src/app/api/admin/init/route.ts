import { NextResponse } from "next/server";

import { hashPassword } from "~/server/auth/password";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

/**
 * POST /api/admin/init
 *
 * Bootstraps the first admin account if none exist.
 * Only works when the admins table is empty — safe to call repeatedly.
 * Creates: admin@gmail.com / admin
 */
export async function POST() {
  try {
    const count = await prisma.admin.count();
    if (count > 0) {
      return NextResponse.json(
        { error: "Admin accounts already exist. Use the admin panel to manage them." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword("admin");

    const admin = await prisma.admin.create({
      data: {
        email: "admin@gmail.com",
        name: "Admin",
        passwordHash,
        isActive:true,
      },
      select: { id: true, email: true, name: true },
    });

    return NextResponse.json({
      message: "Default admin created. Login with admin@gmail.com / admin — change the password immediately.",
      admin: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
