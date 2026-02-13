import { sql } from "drizzle-orm";
import { datetime, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const meetOurFarmers = mysqlTable("tbl_meet_our_farmers", {
  id: varchar("id", { length: 45 }).primaryKey(),
  name: text("name").notNull(),
  image: varchar("image", { length: 255 }),
  shortDescription: text("shortDescription"),
  description: text("description"),
  createdAt: datetime("createdAt").default(sql`CURRENT_TIMESTAMP`),
  address: text("address"),
});
