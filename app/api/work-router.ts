import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { works } from "@db/schema";
import { eq, asc } from "drizzle-orm";

export const workRouter = createRouter({
  list: publicQuery.query(async () => {
    return getDb().query.works.findMany({
      orderBy: [asc(works.sortOrder)],
    });
  }),

  // Admin
  adminCreate: adminQuery
    .input(z.object({
      title: z.string(),
      description: z.string().optional(),
      category: z.string(),
      image: z.string().optional(),
      tech: z.string().optional(),
      link: z.string().optional(),
      sortOrder: z.number().default(0),
    }))
    .mutation(async ({ input }) => {
      const [{ id }] = await getDb().insert(works).values(input).$returningId();
      return { id };
    }),

  adminUpdate: adminQuery
    .input(z.object({ id: z.number(), data: z.object({ title: z.string().optional(), description: z.string().optional(), category: z.string().optional(), image: z.string().optional(), tech: z.string().optional(), link: z.string().optional(), sortOrder: z.number().optional() }) }))
    .mutation(async ({ input }) => {
      await getDb().update(works).set(input.data).where(eq(works.id, input.id));
      return { success: true };
    }),

  adminDelete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().delete(works).where(eq(works.id, input.id));
      return { success: true };
    }),
});
