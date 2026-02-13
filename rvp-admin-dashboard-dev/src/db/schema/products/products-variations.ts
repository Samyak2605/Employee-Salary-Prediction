import {
  date,
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";
import { cities } from "../location/city";
import { products } from "./products";
import { deliveryLocations } from "../location/delivery-locations";

export const productVariations = mysqlTable(
  "product_variations",
  {
    id: int().primaryKey().autoincrement(),
    productId: int("product_id")
      .notNull()
      .references(() => products.id),
    cityId: int("city_id").references(() => cities.id),
    regionId: int("region_id").references(() => deliveryLocations.id),
    price: decimal({ precision: 10, scale: 2 }).notNull(),
    subscriptionPrice: decimal("subscription_price", {
      precision: 10,
      scale: 2,
    }).notNull(),
    costPrice: decimal("cost_price", { precision: 10, scale: 2 }).notNull(),
    subscriptionCostPrice: decimal("subscription_cost_price", {
      precision: 10,
      scale: 2,
    }).notNull(),
    variantName: varchar("variant_name", { length: 255 }).notNull(),
    quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
    unit: mysqlEnum("unit", [
      "kg",
      "gm",
      "ltr",
      "ml",
      "pieces",
      "packet",
      "box",
    ]).notNull(),
    packOf: int("pack_of").default(1),
    inventoryWithFarmlokal: int("inventory_with_farmlokal").default(0),
    inventoryWithRider: int("inventory_with_rider").default(0),
    inventoryWithBrand: int("inventory_with_brand").default(0),
    expiryDate: date("expiry_date"),
    skuCode: varchar("sku_code", { length: 100 }),
    shippingWeight: decimal("shipping_weight", { precision: 10, scale: 2 }),
    tax: decimal("tax", { precision: 5, scale: 2 }).default("0.00"),
    discount: decimal("discount", { precision: 5, scale: 2 }).default("0.00"),
    image: varchar("img", { length: 500 }),
    // Sale settings fields
    saleEnabled: tinyint("sale_enabled").default(0),
    saleType: mysqlEnum("sale_type", ["PRICE", "PERCENT"]),
    salePercent: decimal("sale_percent", { precision: 5, scale: 2 }),
    salePrice: decimal("sale_price", { precision: 10, scale: 2 }),
    saleSubscriptionPrice: decimal("sale_subscription_price", {
      precision: 10,
      scale: 2,
    }),
    saleStartDate: date("sale_start_date"),
    saleEndDate: date("sale_end_date"),
  },
  (table) => [
    index("product_id").on(table.productId),
    index("city_id").on(table.cityId),
    index("region_id").on(table.regionId),
    index("idx_variation_product_city_region").on(
      table.productId,
      table.cityId,
      table.regionId,
    ),
    index("idx_cost_price").on(table.costPrice),
    index("idx_subscription_cost_price").on(table.subscriptionCostPrice),
  ],
);

export type NewProductVariant = typeof productVariations.$inferInsert;
