import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const shgRequestsTable = pgTable("shg_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  village: text("village").notNull(),
  taluka: text("taluka").notNull().default(""),
  district: text("district").notNull(),
  state: text("state").notNull().default("Maharashtra"),
  description: text("description"),
  contactEmail: text("contact_email").notNull(),
  contactMobile: text("contact_mobile").notNull(),
  members: jsonb("members").notNull(), // array of { fullName, gender, email }
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertShgRequestSchema = createInsertSchema(shgRequestsTable).omit({ id: true, createdAt: true });
export type InsertShgRequest = z.infer<typeof insertShgRequestSchema>;
export type ShgRequest = typeof shgRequestsTable.$inferSelect;
