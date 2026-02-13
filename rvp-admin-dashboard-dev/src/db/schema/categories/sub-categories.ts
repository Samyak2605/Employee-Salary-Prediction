import { int, json, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";
import { childCategories } from "./child-categories";

export const subCategories = mysqlTable("tbl_cat_sc", {
  id: int().primaryKey().autoincrement(),
  superCategoryId: int("sc_id")
    .notNull()
    .references(() => childCategories.id),
  name: text("cat_name").notNull(),
  description: text().notNull(),
  img: text("cat_img").notNull(),
  status: int().notNull(),
  order: int("cat_order").notNull(),
  metaDescription: text("meta_description").notNull(),
  slugUrl: varchar("slug_url", { length: 255 }).notNull(),
  focusKeyword: varchar("focus_keyword", { length: 255 }).notNull(),
  structuredData: json("structured_data"),
  ogTitle: varchar("og_title", { length: 255 }).notNull(),
  ogDescription: text("og_description").notNull(),
  ogImage: varchar("og_image", { length: 255 }).notNull(),
  canonicalUrl: varchar("canonical_url", { length: 255 }),
});

export type NewSubCategory = typeof subCategories.$inferInsert;
