import { Router, type IRouter } from "express";
import { db, productsTable, shgGroupsTable, ordersTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { GetMarketplaceSummaryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/summary", async (_req, res): Promise<void> => {
  const [productCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(productsTable);

  const [shgCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(shgGroupsTable);

  const [orderCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(ordersTable);

  const totalShgGroups = Number(shgCount?.count ?? 0);
  const totalProducts = Number(productCount?.count ?? 0);
  const totalOrders = Number(orderCount?.count ?? 0);

  const summary = {
    totalProducts,
    totalShgGroups,
    totalWomenEmpowered: totalShgGroups * 12,
    totalStates: 18,
    totalOrders,
    featuredCategories: ["Handicrafts", "Food Products", "Clothing", "Organic Products", "Home Decor"],
  };

  res.json(GetMarketplaceSummaryResponse.parse(summary));
});

export default router;
