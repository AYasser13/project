import type {
  AdminDashboardStatsType,
  AdminUserRowType,
  AdminStoreRowType,
  AuditLogEntryType,
} from "@zmall/shared";

import { prisma } from "~/server/db/client";

export async function getDashboardStats(): Promise<AdminDashboardStatsType> {
  const [
    totalUsers,
    totalStores,
    activeStores,
    pausedStores,
    disabledStores,
    usersWithProfile,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.store.count({ where: { subscriptionStatus: "active" } }),
    prisma.store.count({ where: { subscriptionStatus: "paused" } }),
    prisma.store.count({ where: { subscriptionStatus: "disabled" } }),
    prisma.bodyProfile.count(),
  ]);

  return {
    total_users: totalUsers,
    total_stores: totalStores,
    active_stores: activeStores,
    paused_stores: pausedStores,
    disabled_stores: disabledStores,
    users_with_profile: usersWithProfile,
  };
}

export async function listUsers(
  limit = 50,
  offset = 0,
): Promise<{ users: AdminUserRowType[]; total: number }> {
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        bodyProfile: { select: { id: true } },
        store: { select: { id: true } },
      },
    }),
    prisma.user.count(),
  ]);

  return {
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      has_body_profile: u.bodyProfile !== null,
      has_store: u.store !== null,
      created_at: u.createdAt.toISOString(),
    })),
    total,
  };
}

export async function listStores(
  limit = 50,
  offset = 0,
): Promise<{ stores: AdminStoreRowType[]; total: number }> {
  const [stores, total] = await Promise.all([
    prisma.store.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
      include: {
        owner: { select: { email: true, name: true } },
        domains: { select: { id: true } },
      },
    }),
    prisma.store.count(),
  ]);

  return {
    stores: stores.map((s) => ({
      id: s.id,
      name: s.name,
      owner_email: s.owner.email,
      owner_name: s.owner.name,
      public_key: s.publicKey,
      domain_count: s.domains.length,
      plan: s.plan,
      subscription_status: s.subscriptionStatus as string,
      created_at: s.createdAt.toISOString(),
    })),
    total,
  };
}

export async function getRecentAuditLogs(
  limit = 20,
): Promise<AuditLogEntryType[]> {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { admin: { select: { email: true } } },
  });

  return logs.map((l) => ({
    id: l.id,
    admin_email: l.admin.email,
    action: l.action,
    target_type: l.targetType,
    target_id: l.targetId,
    details: l.details,
    created_at: l.createdAt.toISOString(),
  }));
}
