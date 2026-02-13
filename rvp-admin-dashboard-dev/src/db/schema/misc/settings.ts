import {
  mysqlTable,
  int,
  text,
  mediumtext,
  decimal,
  time,
} from "drizzle-orm/mysql-core";

export const settings = mysqlTable("setting", {
  id: int("id").primaryKey().autoincrement(),

  logo: mediumtext("logo").notNull(),
  dTitle: mediumtext("d_title").notNull(),
  oneKey: mediumtext("one_key").notNull(),
  oneHash: mediumtext("one_hash").notNull(),

  rKey: text("r_key").notNull(),
  rHash: text("r_hash").notNull(),

  currency: text("currency").notNull(),
  timezone: text("timezone").notNull(),
  policy: text("policy").notNull(),
  about: text("about").notNull(),
  contact: text("contact").notNull(),
  terms: text("terms").notNull(),

  pLimit: int("p_limit").notNull(),
  pdbanner: text("pdbanner"),

  signupCredit: int("signupcredit").notNull(),
  referCredit: int("refercredit").notNull(),

  maxCreditPerTransaction: decimal("max_credit_per_transaction", {
    precision: 10,
    scale: 2,
  }).default("10.00"),

  maxReviewCreditPerTransaction: decimal("max_reviewcredit_per_transaction", {
    precision: 10,
    scale: 2,
  }).default("0.00"),

  reviewCredit: int("reviewcredit").notNull().default(0),

  deliveryOrderCutoffTime: time("delivery_order_cutoff_time"),

  minOrderForTesting: int("min_order_for_testing").notNull().default(0),
  minOrderForProductRating: int("min_order_for_product_rating")
    .notNull()
    .default(0),
  minOrderForSupplierRating: int("min_order_for_supplier_rating")
    .notNull()
    .default(0),

  proximityRadiusKm: decimal("proximity_radius_km", {
    precision: 5,
    scale: 2,
  })
    .notNull()
    .default("0.00"),

  debugOtp: int("debugOtp"),
});

export type NewSettings = typeof settings.$inferInsert;
