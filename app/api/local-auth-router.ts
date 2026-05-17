import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { localUsers } from "@db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "kairo-local-auth-secret-key";

function generateToken(userId: number): string {
  return jwt.sign({ localUserId: userId }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyLocalToken(token: string): { localUserId: number } | null {
  try {
    return jwt.verify(token, JWT_SECRET, { clockTolerance: 60 }) as { localUserId: number };
  } catch {
    return null;
  }
}

export const localAuthRouter = createRouter({
  register: publicQuery
    .input(z.object({
      username: z.string().min(3, "用户名至少3个字符").max(100),
      email: z.string().email("请输入有效的邮箱"),
      displayName: z.string().min(1, "昵称不能为空").max(255),
      password: z.string().min(6, "密码至少6个字符").max(100),
      bio: z.string().max(500).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.query.localUsers.findFirst({
        where: or(eq(localUsers.username, input.username), eq(localUsers.email, input.email)),
      });
      if (existing) {
        throw new Error(existing.username === input.username ? "用户名已被注册" : "邮箱已被注册");
      }
      const passwordHash = await bcrypt.hash(input.password, 10);
      const [{ id }] = await db.insert(localUsers).values({
        username: input.username,
        email: input.email,
        displayName: input.displayName,
        passwordHash,
        bio: input.bio || null,
      }).$returningId();
      const token = generateToken(id);
      return { token, user: { id, username: input.username, displayName: input.displayName, email: input.email } };
    }),

  login: publicQuery
    .input(z.object({
      username: z.string(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const user = await db.query.localUsers.findFirst({
        where: eq(localUsers.username, input.username),
      });

      if (!user) throw new Error("用户名或密码错误");

      // Check lock
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new Error("账户已被锁定，请稍后重试");
      }

      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        const newAttempts = (user.loginAttempts || 0) + 1;
        if (newAttempts >= 10) {
          await db.update(localUsers).set({
            loginAttempts: newAttempts,
            lockedUntil: new Date(Date.now() + 30 * 60 * 1000),
          }).where(eq(localUsers.id, user.id));
          throw new Error("登录失败次数过多，账户已锁定30分钟");
        }
        await db.update(localUsers).set({ loginAttempts: newAttempts }).where(eq(localUsers.id, user.id));
        throw new Error("用户名或密码错误");
      }

      // Reset attempts
      await db.update(localUsers).set({
        loginAttempts: 0,
        lockedUntil: null,
        updatedAt: new Date(),
      }).where(eq(localUsers.id, user.id));

      const token = generateToken(user.id);
      return {
        token,
        user: {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          email: user.email,
          role: user.role,
        },
      };
    }),

  me: publicQuery.query(async ({ ctx }) => {
    if (!ctx.localUser) return null;
    return {
      id: ctx.localUser.id,
      name: ctx.localUser.displayName,
      displayName: ctx.localUser.displayName,
      username: ctx.localUser.username,
      email: ctx.localUser.email,
      avatar: ctx.localUser.avatar,
      role: ctx.localUser.role,
      bio: ctx.localUser.bio,
      createdAt: ctx.localUser.createdAt,
    };
  }),

  updateProfile: publicQuery
    .input(z.object({
      displayName: z.string().min(1).max(255).optional(),
      bio: z.string().max(500).optional(),
      avatar: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.localUser) throw new Error("Not authenticated");
      await getDb().update(localUsers).set(input).where(eq(localUsers.id, ctx.localUser.id));
      return { success: true };
    }),

  changePassword: publicQuery
    .input(z.object({
      oldPassword: z.string(),
      newPassword: z.string().min(6).max(100),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.localUser) throw new Error("Not authenticated");
      const user = await getDb().query.localUsers.findFirst({
        where: eq(localUsers.id, ctx.localUser.id),
      });
      if (!user) throw new Error("User not found");
      const valid = await bcrypt.compare(input.oldPassword, user.passwordHash);
      if (!valid) throw new Error("旧密码错误");
      const newHash = await bcrypt.hash(input.newPassword, 10);
      await getDb().update(localUsers).set({ passwordHash: newHash }).where(eq(localUsers.id, user.id));
      return { success: true };
    }),
});
