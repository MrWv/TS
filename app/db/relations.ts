import { relations } from "drizzle-orm";
import { users, localUsers, articles, categories, tags, articleTags, comments, likes } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  comments: many(comments),
  likes: many(likes),
}));

export const localUsersRelations = relations(localUsers, ({ many }) => ({
  comments: many(comments),
  likes: many(likes),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  category: one(categories, { fields: [articles.categoryId], references: [categories.id] }),
  articleTags: many(articleTags),
  comments: many(comments),
  likes: many(likes),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  articleTags: many(articleTags),
}));

export const articleTagsRelations = relations(articleTags, ({ one }) => ({
  article: one(articles, { fields: [articleTags.articleId], references: [articles.id] }),
  tag: one(tags, { fields: [articleTags.tagId], references: [tags.id] }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  article: one(articles, { fields: [comments.articleId], references: [articles.id] }),
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  localUser: one(localUsers, { fields: [comments.localUserId], references: [localUsers.id] }),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  article: one(articles, { fields: [likes.articleId], references: [articles.id] }),
  user: one(users, { fields: [likes.userId], references: [users.id] }),
  localUser: one(localUsers, { fields: [likes.localUserId], references: [localUsers.id] }),
}));
