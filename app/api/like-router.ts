import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { likes } from "@db/schema";
import { eq, and, count } from "drizzle-orm";

export const likeRouter = createRouter({
  count: publicQuery
    .input(z.object({ articleId: z.number() }))
    .query(async ({ input }) => {
      const result = await getDb()
        .select({ count: count() })
        .from(likes)
        .where(eq(likes.articleId, input.articleId));
      return result[0]?.count ?? 0;
    }),

  hasLiked: publicQuery
    .input(z.object({ articleId: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user && !ctx.localUser) return false;
      const conditions = [eq(likes.articleId, input.articleId)];
      if (ctx.user) {
        conditions.push(eq(likes.userId, ctx.user.id));
      } else if (ctx.localUser) {
        conditions.push(eq(likes.localUserId, ctx.localUser.id));
      }
      const result = await getDb().query.likes.findFirst({
        where: and(...conditions),
      });
      return !!result;
    }),

  toggle: publicQuery
    .input(z.object({ articleId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const conditions = [eq(likes.articleId, input.articleId)];
      if (ctx.user) {
        conditions.push(eq(likes.userId, ctx.user.id));
      } else if (ctx.localUser) {
        conditions.push(eq(likes.localUserId, ctx.localUser.id));
      } else {
        throw new Error("Login required to like");
      }

      const existing = await db.query.likes.findFirst({
        where: and(...conditions),
      });

      if (existing) {
        await db.delete(likes).where(eq(likes.id, existing.id));
        return { liked: false };
      } else {
        if (ctx.user) {
          await db.insert(likes).values({ articleId: input.articleId, userId: ctx.user.id });
        } else if (ctx.localUser) {
          await db.insert(likes).values({ articleId: input.articleId, localUserId: ctx.localUser.id });
        }
        return { liked: true };
      }
    }),
});
