import { authRouter } from "./auth-router";
import { articleRouter } from "./article-router";
import { commentRouter } from "./comment-router";
import { likeRouter } from "./like-router";
import { localAuthRouter } from "./local-auth-router";
import { contactRouter } from "./contact-router";
import { workRouter } from "./work-router";
import { bookRouter } from "./book-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  localAuth: localAuthRouter,
  article: articleRouter,
  comment: commentRouter,
  like: likeRouter,
  contact: contactRouter,
  work: workRouter,
  book: bookRouter,
});

export type AppRouter = typeof appRouter;
