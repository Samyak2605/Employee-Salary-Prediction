import { int, mysqlTable, text } from "drizzle-orm/mysql-core";

export const admin = mysqlTable("admin", {
  id: int().primaryKey().autoincrement(),
  username: text().notNull(),
  passowrd: text().notNull(),
});
