import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { books } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const bookRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.books.findMany({
      orderBy: [desc(books.readDate)],
    });
  }),

  stats: publicQuery.query(async () => {
    const db = getDb();
    const all = await db.query.books.findMany();
    const total = all.length;
    const avgRating = total > 0 ? (all.reduce((acc, b) => acc + b.rating, 0) / total).toFixed(1) : "0";
    const fiveStar = all.filter((b) => b.rating === 5).length;
    return { total, avgRating, fiveStar };
  }),

  // Admin
  adminCreate: adminQuery
    .input(z.object({
      title: z.string(),
      author: z.string(),
      rating: z.number().min(1).max(5),
      readDate: z.string().optional(),
      cover: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const [{ id }] = await getDb().insert(books).values(input).$returningId();
      return { id };
    }),

  adminUpdate: adminQuery
    .input(z.object({ id: z.number(), data: z.object({ title: z.string().optional(), author: z.string().optional(), rating: z.number().optional(), readDate: z.string().optional(), cover: z.string().optional(), notes: z.string().optional() }) }))
    .mutation(async ({ input }) => {
      await getDb().update(books).set(input.data).where(eq(books.id, input.id));
      return { success: true };
    }),

  adminDelete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().delete(books).where(eq(books.id, input.id));
      return { success: true };
    }),
});
