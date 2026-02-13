import {
  index,
  int,
  json,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

export const childCategories = mysqlTable(
  "tbl_child_cat",
  {
    id: int().primaryKey().autoincrement(),
    name: varchar("title", { length: 256 }).notNull(),
    description: varchar({ length: 256 }).notNull(),
    img: varchar("child_cat_img", { length: 256 }).notNull(),
    order: int("child_cat_ord").notNull(),
    discount: int(),
    subCategoryId: int("sub_cat_id"),
    status: int().notNull().default(1),
    metaDescription: text("meta_description").notNull(),
    slugUrl: varchar("slug_url", { length: 255 }).notNull(),
    focusKeyword: varchar("focus_keyword", { length: 255 }).notNull(),
    structuredData: json("structured_data"),
    ogTitle: varchar("og_title", { length: 255 }).notNull(),
    ogDescription: text("og_description").notNull(),
    ogImage: varchar("og_image", { length: 255 }).notNull(),
    canonicalUrl: varchar("canonical_url", { length: 255 }),
  },
  (table) => [
    index("idx_title").on(table.name),
    index("idx_child_cat_ord").on(table.order),
  ],
);

export type NewChildCategory = typeof childCategories.$inferInsert;
