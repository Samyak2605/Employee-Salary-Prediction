import { int, json, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const superCategories = mysqlTable("tbl_super_category", {
  id: int().primaryKey().autoincrement(),
  name: varchar("sc_name", { length: 255 }).notNull(),
  description: text().notNull(),
  img: text("sc_img").notNull(),
  status: int().notNull(),
  order: int("sc_order").notNull(),
  metaDescription: text("meta_description").notNull(),
  slugUrl: varchar("slug_url", { length: 255 }).notNull(),
  focusKeyword: varchar("focus_keyword", { length: 255 }).notNull(),
  structuredData: json("structured_data"),
  ogTitle: varchar("og_title", { length: 255 }).notNull(),
  ogDescription: text("og_description").notNull(),
  ogImage: varchar("og_image", { length: 255 }).notNull(),
  canonicalUrl: varchar("canonical_url", { length: 255 }),
});

export type NewSuperCategory = typeof superCategories.$inferInsert;
