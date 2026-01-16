import { db } from "./db";
import {
  revenue,
  stats,
  type InsertRevenue,
  type InsertStat,
  type Revenue,
  type Stat
} from "@shared/schema";

export interface IStorage {
  getRevenue(): Promise<Revenue[]>;
  getStats(): Promise<Stat[]>;
  seedData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getRevenue(): Promise<Revenue[]> {
    return await db.select().from(revenue);
  }

  async getStats(): Promise<Stat[]> {
    return await db.select().from(stats);
  }

  async seedData(): Promise<void> {
    const revenueCount = await db.select().from(revenue);
    if (revenueCount.length === 0) {
      const revenueData: InsertRevenue[] = [
        { month: 'Jan', revenue: 1200, expenses: -2800 },
        { month: 'Feb', revenue: 2600, expenses: -1200 },
        { month: 'Mar', revenue: 1000, expenses: -2400 },
        { month: 'Apr', revenue: 3600, expenses: -1500 },
        { month: 'May', revenue: 2100, expenses: -2200 },
        { month: 'Jun', revenue: 2700, expenses: -1800 },
        { month: 'Jul', revenue: 2200, expenses: -1000 },
        { month: 'Aug', revenue: 1300, expenses: -2000 },
        { month: 'Sep', revenue: 2400, expenses: -1300 },
      ];
      await db.insert(revenue).values(revenueData);

      const statsData: InsertStat[] = [
        { label: 'Novos clientes', value: '83%', change: 0, trend: 'neutral', progress: 83 },
        { label: 'Renda total', value: '$680', change: 18, trend: 'up', progress: 0 },
      ];
      await db.insert(stats).values(statsData);
    }
  }
}

export const storage = new DatabaseStorage();
