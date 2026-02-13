import { int, mysqlTable, text } from "drizzle-orm/mysql-core";

export const cities = mysqlTable("tbl_city", {
  id: int().notNull().primaryKey().autoincrement(),
  title: text().notNull(),
  cimg: text().notNull(),
  status: int().notNull(),
  deliveryCharge: int("d_charage").notNull(),
});
