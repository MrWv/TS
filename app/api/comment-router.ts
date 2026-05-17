import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { comments } from "@db/schema";
import { eq, and, desc, count } from "drizzle-orm";

export const commentRouter = createRouter({
  list: publicQuery
    .input(z.object({ articleId: z.number() }))
    .query(async ({ input }) => {
      return getDb().query.comments.findMany({
        where: and(
          eq(comments.articleId, input.articleId),
          eq(comments.status, "approved"),
        ),
        with: { user: true, localUser: true },
        orderBy: [desc(comments.createdAt)],
      });
    }),

  create: publicQuery
    .input(z.object({
      articleId: z.number(),
      content: z.string().min(1, "评论内容不能为空").max(2000, "评论最长2000字"),
      guestName: z.string().max(100).optional(),
      guestEmail: z.string().email().max(320).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();

      if (ctx.user) {
        await db.insert(comments).values({
          articleId: input.articleId,
          content: input.content,
          userId: ctx.user.id,
          status: "approved",
        });
      } else if (ctx.localUser) {
        await db.insert(comments).values({
          articleId: input.articleId,
          content: input.content,
          localUserId: ctx.localUser.id,
          status: "approved",
        });
      } else {
        if (!input.guestName || !input.content) {
          throw new Error("Name and content are required for guest comments");
        }
        await db.insert(comments).values({
          articleId: input.articleId,
          content: input.content,
          guestName: input.guestName,
          guestEmail: input.guestEmail || null,
          status: "approved",
        });
      }

      return { success: true };
    }),

  // Admin
  adminList: adminQuery.query(async () => {
    return getDb().query.comments.findMany({
      with: {
        user: true,
        localUser: true,
      },
      orderBy: [desc(comments.createdAt)],
    });
  }),

  adminUpdateStatus: adminQuery
    .input(z.object({ id: z.number(), status: z.enum(["pending", "approved", "rejected"]) }))
    .mutation(async ({ input }) => {
      await getDb().update(comments).set({ status: input.status }).where(eq(comments.id, input.id));
      return { success: true };
    }),

  adminDelete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().delete(comments).where(eq(comments.id, input.id));
      return { success: true };
    }),

  countByArticle: publicQuery
    .input(z.object({ articleId: z.number() }))
    .query(async ({ input }) => {
      const result = await getDb()
        .select({ count: count() })
        .from(comments)
        .where(and(eq(comments.articleId, input.articleId), eq(comments.status, "approved")));
      return result[0]?.count ?? 0;
    }),
});
