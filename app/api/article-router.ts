import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { articles, categories, comments, likes } from "@db/schema";
import { eq, and, desc, sql, count } from "drizzle-orm";

export const articleRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        category: z.string().optional(),
        search: z.string().optional(),
        featured: z.boolean().optional(),
      }).optional(),
    )
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = [];
      if (input?.category) {
        const cat = await db.query.categories.findFirst({
          where: eq(categories.name, input.category),
        });
        if (cat) conditions.push(eq(articles.categoryId, cat.id));
      }
      if (input?.featured !== undefined) {
        conditions.push(eq(articles.featured, input.featured ? "true" : "false"));
      }
      conditions.push(eq(articles.published, "true"));

      const where = conditions.length > 0 ? and(...conditions) : undefined;
      const results = await db.query.articles.findMany({
        where,
        with: { category: true, articleTags: { with: { tag: true } } },
        orderBy: [desc(articles.createdAt)],
      });

      // Filter by search text
      let filtered = results;
      if (input?.search) {
        const q = input.search.toLowerCase();
        filtered = results.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            (a.description && a.description.toLowerCase().includes(q)) ||
            a.articleTags.some((at) => at.tag.name.toLowerCase().includes(q)),
        );
      }

      return filtered.map((a) => ({
        ...a,
        tags: a.articleTags.map((at) => at.tag.name),
      }));
    }),

  byId: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const article = await db.query.articles.findFirst({
        where: eq(articles.id, input.id),
        with: { category: true, articleTags: { with: { tag: true } } },
      });
      if (!article) return null;
      const likeCount = await db
        .select({ count: count() })
        .from(likes)
        .where(eq(likes.articleId, input.id));
      const commentCount = await db
        .select({ count: count() })
        .from(comments)
        .where(and(eq(comments.articleId, input.id), eq(comments.status, "approved")));
      return {
        ...article,
        tags: article.articleTags.map((at) => at.tag.name),
        likeCount: likeCount[0]?.count ?? 0,
        commentCount: commentCount[0]?.count ?? 0,
      };
    }),

  bySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const article = await db.query.articles.findFirst({
        where: eq(articles.slug, input.slug),
        with: { category: true, articleTags: { with: { tag: true } } },
      });
      if (!article) return null;
      const likeCount = await db
        .select({ count: count() })
        .from(likes)
        .where(eq(likes.articleId, article.id));
      const commentCount = await db
        .select({ count: count() })
        .from(comments)
        .where(and(eq(comments.articleId, article.id), eq(comments.status, "approved")));
      return {
        ...article,
        tags: article.articleTags.map((at) => at.tag.name),
        likeCount: likeCount[0]?.count ?? 0,
        commentCount: commentCount[0]?.count ?? 0,
      };
    }),

  categories: publicQuery.query(async () => {
    const db = getDb();
    const cats = await db.query.categories.findMany();
    const result = [];
    for (const cat of cats) {
      const c = await db
        .select({ count: count() })
        .from(articles)
        .where(and(eq(articles.categoryId, cat.id), eq(articles.published, "true")));
      result.push({ ...cat, articleCount: c[0]?.count ?? 0 });
    }
    return result;
  }),

  archive: publicQuery.query(async () => {
    const db = getDb();
    const results = await db.query.articles.findMany({
      where: eq(articles.published, "true"),
      with: { category: true },
      orderBy: [desc(articles.date)],
    });
    const grouped: Record<string, typeof results> = {};
    for (const a of results) {
      const month = a.date.substring(0, 7);
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(a);
    }
    return grouped;
  }),

  related: publicQuery
    .input(z.object({ id: z.number(), limit: z.number().default(3) }))
    .query(async ({ input }) => {
      const db = getDb();
      const article = await db.query.articles.findFirst({
        where: eq(articles.id, input.id),
        with: { category: true },
      });
      if (!article) return [];
      const related = await db.query.articles.findMany({
        where: and(
          eq(articles.categoryId, article.categoryId),
          eq(articles.published, "true"),
        ),
        with: { category: true },
        limit: input.limit + 1,
        orderBy: [desc(articles.createdAt)],
      });
      return related.filter((a) => a.id !== input.id).slice(0, input.limit);
    }),

  incrementViews: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb()
        .update(articles)
        .set({ viewCount: sql`${articles.viewCount} + 1` })
        .where(eq(articles.id, input.id));
      return { success: true };
    }),

  // Admin endpoints
  adminList: adminQuery.query(async () => {
    return getDb().query.articles.findMany({
      with: { category: true },
      orderBy: [desc(articles.createdAt)],
    });
  }),

  adminCreate: adminQuery
    .input(z.object({
      number: z.string(),
      title: z.string(),
      slug: z.string(),
      description: z.string().optional(),
      content: z.string(),
      image: z.string().optional(),
      date: z.string(),
      readTime: z.string().optional(),
      categoryId: z.number(),
      featured: z.enum(["true", "false"]),
      published: z.enum(["true", "false"]),
    }))
    .mutation(async ({ input }) => {
      const [{ id }] = await getDb().insert(articles).values(input).$returningId();
      return { id };
    }),

  adminUpdate: adminQuery
    .input(z.object({
      id: z.number(),
      data: z.object({
        title: z.string().optional(),
        content: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        categoryId: z.number().optional(),
        featured: z.enum(["true", "false"]).optional(),
        published: z.enum(["true", "false"]).optional(),
      }),
    }))
    .mutation(async ({ input }) => {
      await getDb().update(articles).set(input.data).where(eq(articles.id, input.id));
      return { success: true };
    }),

  adminDelete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().delete(articles).where(eq(articles.id, input.id));
      return { success: true };
    }),
});
