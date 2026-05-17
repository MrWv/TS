import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { contacts } from "@db/schema";
import { eq, desc, count } from "drizzle-orm";

export const contactRouter = createRouter({
  create: publicQuery
    .input(z.object({
      name: z.string().min(1, "姓名不能为空").max(255),
      email: z.string().email("请输入有效的邮箱"),
      message: z.string().min(1, "消息内容不能为空").max(5000),
    }))
    .mutation(async ({ input }) => {
      const [{ id }] = await getDb().insert(contacts).values(input).$returningId();
      return { id };
    }),

  // Admin
  adminList: adminQuery.query(async () => {
    return getDb().query.contacts.findMany({
      orderBy: [desc(contacts.createdAt)],
    });
  }),

  adminUpdateStatus: adminQuery
    .input(z.object({ id: z.number(), status: z.enum(["new", "read", "replied"]) }))
    .mutation(async ({ input }) => {
      await getDb().update(contacts).set({ status: input.status }).where(eq(contacts.id, input.id));
      return { success: true };
    }),

  adminDelete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await getDb().delete(contacts).where(eq(contacts.id, input.id));
      return { success: true };
    }),

  adminStats: adminQuery.query(async () => {
    const total = await getDb().select({ count: count() }).from(contacts);
    const new_ = await getDb().select({ count: count() }).from(contacts).where(eq(contacts.status, "new"));
    return { total: total[0]?.count ?? 0, new: new_[0]?.count ?? 0 };
  }),
});
