import type {
  SavedItemResponseType,
  ActivityEntryType,
  PurchaseEntryType,
  BehaviorSummaryType,
} from "@zmall/shared";

import { prisma } from "~/server/db/client";

export async function getSavedItems(
  userId: string,
  limit = 50,
  offset = 0,
): Promise<{ items: SavedItemResponseType[]; total: number }> {
  const [items, total] = await Promise.all([
    prisma.savedItem.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.savedItem.count({ where: { userId } }),
  ]);

  return {
    items: items.map((i) => ({
      id: i.id,
      product_url: i.productUrl,
      domain: i.domain,
      title: i.title,
      brand: i.brand,
      price: i.price,
      currency: i.currency,
      image_url: i.imageUrl,
      category: i.category,
      created_at: i.createdAt.toISOString(),
    })),
    total,
  };
}

export async function getRecentActivity(
  userId: string,
  limit = 30,
): Promise<ActivityEntryType[]> {
  const events = await prisma.userEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return events.map((e) => ({
    id: e.id,
    event_type: e.eventType,
    product_url: e.productUrl,
    domain: e.domain,
    title: e.title,
    brand: e.brand,
    price: e.price,
    created_at: e.createdAt.toISOString(),
  }));
}

export async function getPurchaseHistory(
  userId: string,
  limit = 50,
  offset = 0,
): Promise<{ purchases: PurchaseEntryType[]; total: number }> {
  const [records, total] = await Promise.all([
    prisma.purchaseRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.purchaseRecord.count({ where: { userId } }),
  ]);

  return {
    purchases: records.map((r) => ({
      id: r.id,
      product_url: r.productUrl,
      domain: r.domain,
      title: r.title,
      brand: r.brand,
      price: r.price,
      currency: r.currency,
      selected_size: r.selectedSize,
      fit_result: r.fitResult,
      purchased: r.purchased,
      created_at: r.createdAt.toISOString(),
    })),
    total,
  };
}

export async function getBehaviorSummary(
  userId: string,
): Promise<BehaviorSummaryType> {
  const [views, clicks, saves, purchases, notPurchased, events] =
    await Promise.all([
      prisma.userEvent.count({ where: { userId, eventType: "view" } }),
      prisma.userEvent.count({ where: { userId, eventType: "click" } }),
      prisma.savedItem.count({ where: { userId } }),
      prisma.purchaseRecord.count({ where: { userId, purchased: true } }),
      prisma.purchaseRecord.count({ where: { userId, purchased: false } }),
      prisma.userEvent.findMany({
        where: { userId },
        select: { domain: true, productUrl: true },
        distinct: ["domain", "productUrl"],
      }),
    ]);

  const uniqueDomains = new Set(events.map((e) => e.domain)).size;
  const uniqueProducts = new Set(events.map((e) => e.productUrl)).size;

  return {
    total_views: views,
    total_clicks: clicks,
    total_saves: saves,
    total_purchases: purchases,
    total_not_purchased: notPurchased,
    unique_domains: uniqueDomains,
    unique_products: uniqueProducts,
  };
}

export async function isItemSaved(
  userId: string,
  productUrl: string,
): Promise<boolean> {
  const item = await prisma.savedItem.findUnique({
    where: { userId_productUrl: { userId, productUrl } },
    select: { id: true },
  });
  return item !== null;
}
