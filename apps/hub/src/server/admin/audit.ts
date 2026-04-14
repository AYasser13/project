import { prisma } from "~/server/db/client";

export async function writeAuditLog(params: {
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        adminId: params.adminId,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId,
        details: params.details ?? null,
      },
    });
  } catch {
    // Audit logging should never crash the request
    console.error("[audit] Failed to write audit log entry");
  }
}
