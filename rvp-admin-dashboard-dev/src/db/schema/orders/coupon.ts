import {
  date,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";

export const coupons = mysqlTable("tbl_coupon", {
  id: int().primaryKey().autoincrement(),
  image: text("c_img").notNull(),
  cdate: date("cdate"),
  description: text("c_desc").notNull(),
  value: text("c_value").notNull(),
  code: text("c_title").notNull(),
  status: int().default(1),
  title: text("ctitle").notNull(),
  minAmount: int("min_amt").notNull(),
  couponType: mysqlEnum("coupon_type", [
    "percent",
    "fixed",
    "freeshipping",
    "bogo",
  ]).default("fixed"),
  maxDiscount: decimal("max_discount_amount", { precision: 10, scale: 0 }),
  startDate: date("start_date"),
  endDate: date("end_date"),
  limitPerUser: int("usage_limit_per_user"),
  catId: int("catid"),
});

export type NewCoupon = typeof coupons.$inferInsert;
