import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  index,
} from "drizzle-orm/mysql-core";

// ── Users (OAuth) ──
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ── Local Users (username/password registration) ──
export const localUsers = mysqlTable("local_users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  displayName: varchar("displayName", { length: 255 }).notNull(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  bio: text("bio"),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  loginAttempts: int("loginAttempts").default(0).notNull(),
  lockedUntil: timestamp("lockedUntil"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type LocalUser = typeof localUsers.$inferSelect;
export type InsertLocalUser = typeof localUsers.$inferInsert;

// ── Categories ──
export const categories = mysqlTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;

// ── Articles ──
export const articles = mysqlTable("articles", {
  id: serial("id").primaryKey(),
  number: varchar("number", { length: 10 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  content: text("content").notNull(),
  image: varchar("image", { length: 500 }),
  date: varchar("date", { length: 20 }).notNull(),
  readTime: varchar("readTime", { length: 20 }),
  categoryId: bigint("categoryId", { mode: "number", unsigned: true }).notNull(),
  featured: mysqlEnum("featured", ["true", "false"]).default("false").notNull(),
  published: mysqlEnum("published", ["true", "false"]).default("true").notNull(),
  viewCount: int("viewCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => ({
  categoryIdx: index("category_idx").on(table.categoryId),
  featuredIdx: index("featured_idx").on(table.featured),
  publishedIdx: index("published_idx").on(table.published),
}));

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

// ── Tags ──
export const tags = mysqlTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Tag = typeof tags.$inferSelect;

// ── Article Tags (junction) ──
export const articleTags = mysqlTable("article_tags", {
  id: serial("id").primaryKey(),
  articleId: bigint("articleId", { mode: "number", unsigned: true }).notNull(),
  tagId: bigint("tagId", { mode: "number", unsigned: true }).notNull(),
}, (table) => ({
  articleIdx: index("article_tag_idx").on(table.articleId),
  tagIdx: index("tag_idx").on(table.tagId),
}));

// ── Comments ──
export const comments = mysqlTable("comments", {
  id: serial("id").primaryKey(),
  articleId: bigint("articleId", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  localUserId: bigint("localUserId", { mode: "number", unsigned: true }),
  guestName: varchar("guestName", { length: 100 }),
  guestEmail: varchar("guestEmail", { length: 320 }),
  content: text("content").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("approved").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  articleIdx: index("comment_article_idx").on(table.articleId),
  statusIdx: index("comment_status_idx").on(table.status),
}));

export type Comment = typeof comments.$inferSelect;

// ── Likes ──
export const likes = mysqlTable("likes", {
  id: serial("id").primaryKey(),
  articleId: bigint("articleId", { mode: "number", unsigned: true }).notNull(),
  userId: bigint("userId", { mode: "number", unsigned: true }),
  localUserId: bigint("localUserId", { mode: "number", unsigned: true }),
  guestIp: varchar("guestIp", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  articleIdx: index("like_article_idx").on(table.articleId),
}));

export type Like = typeof likes.$inferSelect;

// ── Contact Messages ──
export const contacts = mysqlTable("contacts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "read", "replied"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Contact = typeof contacts.$inferSelect;

// ── Works / Projects ──
export const works = mysqlTable("works", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }).notNull(),
  image: varchar("image", { length: 500 }),
  tech: varchar("tech", { length: 500 }),
  link: varchar("link", { length: 500 }),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Work = typeof works.$inferSelect;

// ── Books (Reading List) ──
export const books = mysqlTable("books", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 255 }).notNull(),
  rating: int("rating").default(0).notNull(),
  readDate: varchar("readDate", { length: 20 }),
  cover: varchar("cover", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Book = typeof books.$inferSelect;
