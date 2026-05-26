import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const shgGroupsTable = pgTable("shg_groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  village: text("village").notNull(),
  taluka: text("taluka").notNull().default(""),
  district: text("district").notNull(),
  state: text("state").notNull().default("Maharashtra"),
  memberCount: integer("member_count").notNull().default(0),
  productsCount: integer("products_count").notNull().default(0),
  imageUrl: text("image_url"),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertShgGroupSchema = createInsertSchema(shgGroupsTable).omit({ id: true, createdAt: true });
export type InsertShgGroup = z.infer<typeof insertShgGroupSchema>;
export type ShgGroup = typeof shgGroupsTable.$inferSelect;
