import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, shgGroupsTable, shgRequestsTable } from "@workspace/db";
import {
  GetShgGroupParams,
  ListShgGroupsResponse,
  GetShgGroupResponse,
  CreateShgRequestBody,
  ListShgRequestsResponseItem,
} from "@workspace/api-zod";
import { ordersTable, orderItemsTable, productsTable, usersTable } from "@workspace/db";
import { tokenStore } from "./users";

function getUserId(req: { headers: { authorization?: string } }): number | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  return tokenStore.get(token) ?? null;
}

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    shgName: "",
    shgId: p.shgId,
    imageUrl: p.imageUrl ?? "",
    qrCodeUrl: p.qrCodeUrl ?? "",
    productUrl: p.productUrl ?? "",
    description: p.description,
    inStock: p.inStock,
    rating: null,
    reviewCount: null,
    village: p.village ?? "",
    district: p.district ?? "",
  };
}

const router: IRouter = Router();

// SHG Orders routes must be registered BEFORE /shg/:id to avoid route conflict
router.get("/shg/orders", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user || user.role !== "shg_member" || !user.shgId) {
    res.status(403).json({ error: "Forbidden: Not an SHG member" });
    return;
  }

  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.shgId, user.shgId));

  const result = await Promise.all(
    orders
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(async (order) => {
        const orderItems = await db
          .select()
          .from(orderItemsTable)
          .where(eq(orderItemsTable.orderId, order.id));

        const items = await Promise.all(
          orderItems.map(async (item) => {
            const [product] = await db
              .select()
              .from(productsTable)
              .where(eq(productsTable.id, item.productId));
            return {
              id: item.id,
              productId: item.productId,
              quantity: item.quantity,
              product: product ? formatProduct(product) : null,
            };
          })
        );

        return {
          id: order.id,
          status: order.status,
          total: Number(order.total),
          createdAt: order.createdAt.toISOString(),
          shgId: order.shgId,
          mobileNumber: order.mobileNumber,
          address: order.address,
          notes: order.notes,
          otp: order.otp,
          items: items.filter((i) => i.product !== null),
        };
      })
  );

  res.json(result);
});

router.patch("/shg/orders/:id/status", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const orderId = parseInt(req.params.id, 10);
  const { status } = req.body;
  if (status !== "accepted" && status !== "rejected") {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  let otp: string | null = null;
  if (status === "accepted") {
    otp = Math.floor(100000 + Math.random() * 900000).toString();
  }

  const [updatedOrder] = await db
    .update(ordersTable)
    .set({ status, otp })
    .where(eq(ordersTable.id, orderId))
    .returning();

  res.json({
    id: updatedOrder.id,
    status: updatedOrder.status,
    total: Number(updatedOrder.total),
    createdAt: updatedOrder.createdAt.toISOString(),
    shgId: updatedOrder.shgId,
    mobileNumber: updatedOrder.mobileNumber,
    address: updatedOrder.address,
    notes: updatedOrder.notes,
    otp: updatedOrder.otp,
    items: [],
  });
});

router.post("/shg/orders/:id/deliver", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const orderId = parseInt(req.params.id, 10);
  const { otp } = req.body;

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (order.status !== "accepted") {
    res.status(400).json({ error: "Order is not accepted" });
    return;
  }

  if (order.otp !== otp) {
    res.status(400).json({ error: "Invalid OTP" });
    return;
  }

  const [updatedOrder] = await db
    .update(ordersTable)
    .set({ status: "delivered", otp: null })
    .where(eq(ordersTable.id, orderId))
    .returning();

  res.json({
    id: updatedOrder.id,
    status: updatedOrder.status,
    total: Number(updatedOrder.total),
    createdAt: updatedOrder.createdAt.toISOString(),
    shgId: updatedOrder.shgId,
    mobileNumber: updatedOrder.mobileNumber,
    address: updatedOrder.address,
    notes: updatedOrder.notes,
    otp: updatedOrder.otp,
    items: [],
  });
});

router.get("/shg", async (_req, res): Promise<void> => {
  const groups = await db.select().from(shgGroupsTable);
  res.json(ListShgGroupsResponse.parse(groups));
});

router.get("/shg/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetShgGroupParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [group] = await db
    .select()
    .from(shgGroupsTable)
    .where(eq(shgGroupsTable.id, params.data.id));

  if (!group) {
    res.status(404).json({ error: "SHG Group not found" });
    return;
  }

  res.json(GetShgGroupResponse.parse(group));
});

router.post("/shg/request", async (req, res): Promise<void> => {
  const parsed = CreateShgRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [request] = await db
    .insert(shgRequestsTable)
    .values({
      ...parsed.data,
      status: "pending",
    })
    .returning();

  res.status(201).json(ListShgRequestsResponseItem.parse({
    ...request,
    createdAt: request.createdAt.toISOString()
  }));
});

export default router;
