import { NextResponse } from "next/server";

import { AddAdminRequest, UpdateAdminRequest, DeleteAdminRequest } from "@zmall/shared";

import { getCurrentAdmin } from "~/server/admin/session";
import { writeAuditLog } from "~/server/admin/audit";
import { hashPassword } from "~/server/auth/password";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const admins = await prisma.admin.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      admins: admins.map((a) => ({
        id: a.id,
        email: a.email,
        name: a.name,
        is_active: a.isActive,
        created_at: a.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AddAdminRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { email, name } = parsed.data;

  try {
    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An admin with this email already exists" },
        { status: 409 },
      );
    }

    const defaultPassword = await hashPassword("changeme123!");

    const newAdmin = await prisma.admin.create({
      data: { email, name, passwordHash: defaultPassword },
      select: { id: true, email: true, name: true, isActive: true, createdAt: true },
    });

    await writeAuditLog({
      adminId: admin.id,
      action: "admin_created",
      targetType: "admin",
      targetId: newAdmin.id,
      details: `Added admin ${email}`,
    });

    return NextResponse.json({
      admin: {
        id: newAdmin.id,
        email: newAdmin.email,
        name: newAdmin.name,
        is_active: newAdmin.isActive,
        created_at: newAdmin.createdAt.toISOString(),
      },
      message: "Admin created with default password. They should change it on first login.",
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = UpdateAdminRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { admin_id, email, name, is_active, password } = parsed.data;

  try {
    const target = await prisma.admin.findUnique({ where: { id: admin_id } });
    if (!target) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (email !== undefined) data.email = email;
    if (name !== undefined) data.name = name;
    if (is_active !== undefined) data.isActive = is_active;
    if (password !== undefined) data.passwordHash = await hashPassword(password);

    const changedFields = Object.keys(data);
    if (password !== undefined) {
      changedFields.push("password");
      changedFields.splice(changedFields.indexOf("passwordHash"), 1);
    }

    if (changedFields.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const updated = await prisma.admin.update({
      where: { id: admin_id },
      data,
      select: { id: true, email: true, name: true, isActive: true, createdAt: true },
    });

    await writeAuditLog({
      adminId: admin.id,
      action: "admin_updated",
      targetType: "admin",
      targetId: admin_id,
      details: `Updated: ${changedFields.join(", ")}`,
    });

    return NextResponse.json({
      admin: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        is_active: updated.isActive,
        created_at: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

export async function DELETE(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = DeleteAdminRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { admin_id } = parsed.data;

  if (admin_id === admin.id) {
    return NextResponse.json(
      { error: "Cannot delete your own account" },
      { status: 400 },
    );
  }

  try {
    const target = await prisma.admin.findUnique({ where: { id: admin_id } });
    if (!target) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    await prisma.admin.delete({ where: { id: admin_id } });

    await writeAuditLog({
      adminId: admin.id,
      action: "admin_deleted",
      targetType: "admin",
      targetId: admin_id,
      details: `Deleted admin ${target.email}`,
    });

    return NextResponse.json({ message: "Admin deleted" });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
