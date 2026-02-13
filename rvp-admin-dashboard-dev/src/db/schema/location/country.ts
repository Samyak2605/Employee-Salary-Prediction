import { int, mysqlTable, text } from "drizzle-orm/mysql-core";

export const country = mysqlTable("tbl_code", {
  id: int().notNull().primaryKey().autoincrement(),
  countryCode: text("ccode").notNull(),
  status: int().notNull(),
});
