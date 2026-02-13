import {
  AnyMySqlColumn,
  float,
  index,
  int,
  json,
  mysqlTable,
  text,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";
import { childCategories } from "../categories/child-categories";
import { subCategories } from "../categories/sub-categories";
import { cities } from "../location/city";
import { suppliers } from "../suppliers/suppliers";
import { productVariations } from "./products-variations";

export const products = mysqlTable(
  "tbl_product",
  {
    id: int().primaryKey().autoincrement(),
    cityId: int("cityid")
      .notNull()
      .references(() => cities.id),
    superCatId: int("catid")
      .notNull()
      .references(() => childCategories.id),
    subCatId: int("subcatid")
      .notNull()
      .references(() => subCategories.id),
    childCatId: int("child_cat_id")
      .references(() => subCategories.id),
    supplierId: int("supplier_id")
      .notNull()
      .default(0)
      .references(() => suppliers.id),
    img: text("pimg").notNull(),
    title: text("ptitle").notNull(),
    description: text(),
    discount: float("pdisc"),
    variation: text("pvariation"),
    price: float(),
    subscriptionPrice: float("sprice"),
    status: int().notNull(),
    qty: int(),
    fatContent: varchar("fat_content", { length: 45 }),
    shelfLife: int("shelf_life"),
    costPrice: float("cost_price"),
    subscriptionCostPrice: float("subscription_cost_price"),
    slugUrl: varchar("slug_url", { length: 255 }).unique(),
    canonicalUrl: varchar("canonical_url", { length: 255 }),
    focusKeywords: varchar("focus_keywords", { length: 255 }),
    metaDescription: text("meta_description"),
    ogDescription: text("og_description"),
    ogTitle: varchar("og_title", { length: 255 }),
    ogImage: varchar("og_image", { length: 255 }),
    altName: varchar("alt_name", { length: 255 }),
    structureData: json("structure_data"),
    moreImages: json("more_images"),
    defaultVariantId: int("default_variant_id").references(
      (): AnyMySqlColumn => productVariations.id,
      { onDelete: "set null", onUpdate: "cascade" },
    ),
    canBeSubscribed: tinyint("can_be_subscribed").default(0),
  },
  (table) => [
    index("status_idx").on(table.status),
    index("cost_price_idx").on(table.costPrice),
  ],
);

export type NewProduct = typeof products.$inferInsert;
