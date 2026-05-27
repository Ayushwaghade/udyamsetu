import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, cartTable, productsTable, usersTable } from "@workspace/db";
import {
  CreateOrderBody,
  ListOrdersResponse,
} from "@workspace/api-zod";
import { tokenStore } from "./users";

const router: IRouter = Router();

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
    originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
    shgName: p.shgName,
    shgId: p.shgId,
    imageUrl: p.imageUrl,
    qrCodeUrl: p.qrCodeUrl,
    productUrl: p.productUrl,
    description: p.description,
    inStock: p.inStock,
    rating: p.rating != null ? Number(p.rating) : null,
    reviewCount: p.reviewCount,
    village: p.village,
    district: p.district,
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.json([]);
    return;
  }

  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, userId));

  const result = await Promise.all(
    orders.map(async (order) => {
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
        status: order.status as "pending" | "accepted" | "rejected" | "delivered",
        total: Number(order.total),
        createdAt: order.createdAt.toISOString(),
        shgId: order.shgId,
        mobileNumber: order.mobileNumber,
        address: order.address,
        notes: order.notes || undefined,
        otp: order.otp,
        items: items.filter((i) => i.product !== null),
      };
    })
  );

  res.json(ListOrdersResponse.parse(result));
});

router.post("/orders", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cartItems = await db
    .select()
    .from(cartTable)
    .where(eq(cartTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const productDetails = await Promise.all(
    cartItems.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));
      return { item, product };
    })
  );

  const validProductDetails = productDetails.filter(p => p.product !== undefined) as { item: typeof cartItems[0], product: typeof productsTable.$inferSelect }[];

  const groupedByShg = validProductDetails.reduce((acc, curr) => {
    const shgId = curr.product.shgId;
    if (!acc[shgId]) acc[shgId] = { total: 0, items: [] };
    acc[shgId].items.push(curr);
    acc[shgId].total += Number(curr.product.price) * curr.item.quantity;
    return acc;
  }, {} as Record<number, { total: number, items: typeof validProductDetails }>);

  const createdOrders = [];

  for (const [shgIdStr, group] of Object.entries(groupedByShg)) {
    const shgId = parseInt(shgIdStr, 10);
    const [order] = await db
      .insert(ordersTable)
      .values({
        userId,
        total: group.total.toString(),
        address: parsed.data.address,
        mobileNumber: parsed.data.mobileNumber,
        notes: parsed.data.notes ?? "",
        shgId,
        status: "pending",
      })
      .returning();

    await Promise.all(
      group.items.map(async ({ item, product }) => {
        await db.insert(orderItemsTable).values({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
        });
      })
    );
    
    createdOrders.push(order);
  }

  await db.delete(cartTable).where(eq(cartTable.userId, userId));

  if (createdOrders.length === 0) {
    res.status(500).json({ error: "Failed to create orders" });
    return;
  }

  const order = createdOrders[0];
  const orderItemsDb = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, order.id));

  const items = await Promise.all(
    orderItemsDb.map(async (item) => {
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

  res.status(201).json({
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
  });
});


export default router;

