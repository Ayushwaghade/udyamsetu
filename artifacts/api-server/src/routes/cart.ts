import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartTable, productsTable } from "@workspace/db";
import {
  AddToCartBody,
  RemoveFromCartParams,
  GetCartResponse,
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

router.get("/cart", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.json([]);
    return;
  }

  const cartItems = await db
    .select()
    .from(cartTable)
    .where(eq(cartTable.userId, userId));

  const result = await Promise.all(
    cartItems.map(async (item) => {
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

  const valid = result.filter((r) => r.product !== null);
  res.json(GetCartResponse.parse(valid));
});

router.post("/cart", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productId, quantity } = parsed.data;

  const existing = await db
    .select()
    .from(cartTable)
    .where(and(eq(cartTable.userId, userId), eq(cartTable.productId, productId)));

  let cartItem;
  if (existing.length > 0) {
    [cartItem] = await db
      .update(cartTable)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartTable.id, existing[0].id))
      .returning();
  } else {
    [cartItem] = await db
      .insert(cartTable)
      .values({ userId, productId, quantity })
      .returning();
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId));

  res.status(201).json({
    id: cartItem.id,
    productId: cartItem.productId,
    quantity: cartItem.quantity,
    product: formatProduct(product),
  });
});

router.delete("/cart/:id", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = RemoveFromCartParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(cartTable)
    .where(and(eq(cartTable.id, params.data.id), eq(cartTable.userId, userId)));

  res.sendStatus(204);
});

export default router;
