import { mysqlTable, int, text } from "drizzle-orm/mysql-core";
import { cities } from "./city";
import { suppliers } from "../suppliers/suppliers";

export const riders = mysqlTable("tbl_rider", {
  id: int("id").primaryKey().autoincrement(),
  name: text("name").notNull(),
  mobile: text("mobile").notNull(),
  email: text("email").notNull(),
  cityId: int("cid")
    .notNull()
    .references(() => cities.id),
  address: text("address").notNull(),
  status: int("status").notNull(),
  password: text("password").notNull(),
  reject: int("reject").notNull().default(0),
  accept: int("accept").notNull().default(0),
  complete: int("complete").notNull().default(0),
  a_status: int("a_status").notNull().default(1),
  commission: int("commission").notNull(),
  supplier_id: int("supplier_id")
    .notNull()
    .references(() => suppliers.id),
});
