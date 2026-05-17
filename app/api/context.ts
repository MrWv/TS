import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "@db/schema";
import { authenticateRequest } from "./kimi/auth";
import { verifyLocalToken } from "./local-auth-router";
import { getDb } from "./queries/connection";
import { localUsers } from "@db/schema";
import { eq } from "drizzle-orm";

export type LocalUserContext = {
  id: number;
  username: string;
  displayName: string;
  email: string | null;
  avatar: string | null;
  role: "user" | "admin";
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
  localUser?: LocalUserContext;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try OAuth auth
  try {
    ctx.user = await authenticateRequest(opts.req.headers);
  } catch {
    // OAuth auth optional
  }

  // Try local auth (from x-local-auth-token header or cookie)
  if (!ctx.user) {
    try {
      const token =
        opts.req.headers.get("x-local-auth-token") ||
        getCookieValue(opts.req.headers.get("cookie") || "", "local_auth_token");
      if (token) {
        const payload = verifyLocalToken(token);
        if (payload) {
          const user = await getDb().query.localUsers.findFirst({
            where: eq(localUsers.id, payload.localUserId),
          });
          if (user) {
            ctx.localUser = {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              email: user.email,
              avatar: user.avatar,
              role: user.role as "user" | "admin",
              bio: user.bio,
              createdAt: user.createdAt,
              updatedAt: user.updatedAt,
            };
          }
        }
      }
    } catch {
      // Local auth optional
    }
  }

  return ctx;
}

function getCookieValue(cookieStr: string, name: string): string | null {
  const match = cookieStr.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}
