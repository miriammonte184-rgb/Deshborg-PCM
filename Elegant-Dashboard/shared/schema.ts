import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Revenue data for the main bar chart
export const revenue = pgTable("revenue", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(),
  revenue: integer("revenue").notNull(),
  expenses: integer("expenses").notNull(),
});

// General dashboard stats
export const stats = pgTable("stats", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  change: integer("change"), // percentage change
  trend: text("trend").$type<"up" | "down" | "neutral">().default("neutral"),
  progress: integer("progress"), // 0-100 for progress bars
});

export const insertRevenueSchema = createInsertSchema(revenue).omit({ id: true });
export const insertStatsSchema = createInsertSchema(stats).omit({ id: true });

export type Revenue = typeof revenue.$inferSelect;
export type Stat = typeof stats.$inferSelect;
export type InsertRevenue = z.infer<typeof insertRevenueSchema>;
export type InsertStat = z.infer<typeof insertStatsSchema>;
