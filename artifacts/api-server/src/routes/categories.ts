import { Router, type IRouter } from "express";
import { ListCategoriesResponse } from "@workspace/api-zod";
import { db, productsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

const categories = [
  { id: 1, name: "Handicrafts", slug: "handicrafts", productCount: 0, iconName: "Palette", description: "Traditional handmade crafts from rural artisans" },
  { id: 2, name: "Food Products", slug: "food-products", productCount: 0, iconName: "UtensilsCrossed", description: "Organic and traditional food items" },
  { id: 3, name: "Clothing", slug: "clothing", productCount: 0, iconName: "Shirt", description: "Handwoven and hand-stitched garments" },
  { id: 4, name: "Organic Products", slug: "organic", productCount: 0, iconName: "Leaf", description: "Natural and organic products from farms" },
  { id: 5, name: "Home Decor", slug: "home-decor", productCount: 0, iconName: "Home", description: "Beautiful handcrafted home decoration items" },
];

router.get("/categories", async (_req, res): Promise<void> => {
  try {
    // Count products by category
    const counts = await db
      .select({
        category: productsTable.category,
        count: sql<number>`count(${productsTable.id})::int`
      })
      .from(productsTable)
      .groupBy(productsTable.category);

    const countMap = new Map<string, number>();
    counts.forEach(c => {
      if (c.category) {
        countMap.set(c.category, c.count);
      }
    });

    const enrichedCategories = categories.map(cat => ({
      ...cat,
      productCount: countMap.get(cat.name) || 0
    }));

    res.json(ListCategoriesResponse.parse(enrichedCategories));
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
