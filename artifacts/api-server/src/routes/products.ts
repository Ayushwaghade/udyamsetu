import { Router, type IRouter } from "express";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import { db, productsTable, usersTable, shgGroupsTable } from "@workspace/db";
import { tokenStore } from "./users";
import {
  ListProductsQueryParams,
  GetProductParams,
  CreateProductBody,
  ListProductsResponse,
  GetProductResponse,
  ListFeaturedProductsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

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

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true))
    .limit(8);
  res.json(ListFeaturedProductsResponse.parse(products.map(formatProduct)));
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, search, shgId, limit = 20, offset = 0 } = parsed.data;
  const conditions: SQL[] = [];

  if (category) conditions.push(ilike(productsTable.category, `%${category}%`));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (shgId) conditions.push(eq(productsTable.shgId, shgId));

  const products = await db
    .select()
    .from(productsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit)
    .offset(offset);

  res.json(ListProductsResponse.parse(products.map(formatProduct)));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(GetProductResponse.parse(formatProduct(product)));
});

router.post("/products", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const userId = tokenStore.get(token);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user || user.role !== "shg_member" || !user.shgId) {
    res.status(403).json({ error: "Forbidden: Only SHG members can upload products" });
    return;
  }

  const [shg] = await db.select().from(shgGroupsTable).where(eq(shgGroupsTable.id, user.shgId));
  if (!shg) {
    res.status(404).json({ error: "SHG not found for this member" });
    return;
  }

  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { originalPrice, ...rest } = parsed.data;
  const [product] = await db
    .insert(productsTable)
    .values({
      ...rest,
      originalPrice: originalPrice?.toString(),
      price: rest.price.toString(),
      shgId: shg.id,
      shgName: shg.name,
      village: shg.village,
      district: shg.district,
    })
    .returning();

  // Increment products count for SHG
  await db.update(shgGroupsTable)
    .set({ productsCount: (shg.productsCount || 0) + 1 })
    .where(eq(shgGroupsTable.id, shg.id));

  res.status(201).json(GetProductResponse.parse(formatProduct(product)));
});

export default router;
