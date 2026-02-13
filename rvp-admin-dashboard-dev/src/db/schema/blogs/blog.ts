import {
  mysqlTable,
  int,
  varchar,
  text,
  json,
  timestamp,
  tinyint,
} from "drizzle-orm/mysql-core";

export const blogs = mysqlTable("blogs", {
  id: int("id").primaryKey().autoincrement(),
  
  // SEO Fields
  focusKeywords: varchar("focus_keywords", { length: 255 }),
  metaDescription: varchar("meta_description", { length: 255 }),
  titleTag: varchar("title_tag", { length: 255 }),
  urlSlug: varchar("url_slug", { length: 255 }).notNull().unique(),
  
  // Structured Data
  structuredDataMarkup: json("structured_data_markup"),
  
  // Open Graph
  ogTitle: varchar("og_title", { length: 255 }),
  ogDescription: varchar("og_description", { length: 255 }),
  ogType: varchar("og_type", { length: 100 }),
  ogSiteName: varchar("og_site_name", { length: 255 }),
  ogImage: text("og_image"),
  ogUrl: text("og_url"),
  
  // Canonical
  canonicalUrl: text("canonical_url"),
  
  // Primary Image
  primaryImage: text("primary_image"),
  
  // Twitter/X
  xTitle: varchar("x_title", { length: 255 }),
  xDescription: varchar("x_description", { length: 255 }),
  
  // Content
  shortDescription: text("short_description"),
  markdownContent: text("markdown_content"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type Blog = typeof blogs.$inferSelect;
export type NewBlog = typeof blogs.$inferInsert;