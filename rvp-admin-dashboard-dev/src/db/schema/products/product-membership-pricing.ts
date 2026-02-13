import { decimal, index, int, mysqlTable } from "drizzle-orm/mysql-core";
import { products } from "./products";
import { membership } from "./membership";
import { productVariations } from "./products-variations";

export const productMembershipPricing = mysqlTable(
  "product_membership_pricing",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("product_id").references(() => products.id),
    membershipId: int("membership_id").references(() => membership.id),
    cityId: int("city_id"),
    regionId: int("region_id"),
    discountedPrice: decimal("discounted_price", { precision: 10, scale: 2 }),
    discountedSubscriptionPrice: decimal("discounted_subscription_price", {
      precision: 10,
      scale: 2,
    }),
    variantId: int("variant_id")
      .notNull()
      .references(() => productVariations.id),
  },
  (table) => [
    index("membership_id").on(table.membershipId),
    index("idx_membership_product_city_region").on(
      table.productId,
      table.cityId,
      table.regionId,
    ),
  ],
);

export type NewProductMembershipPricing =
  typeof productMembershipPricing.$inferInsert;
