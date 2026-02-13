import { sql } from "drizzle-orm";
import {
  AnyMySqlColumn,
  datetime,
  int,
  mysqlTable,
  text,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";
import { country } from "../location/country";

export const users = mysqlTable("tbl_user", {
  id: int().primaryKey().autoincrement(),
  name: text().notNull(),
  mobile: text(),
  password: text(),
  onboardingDate: datetime("rdate").default(sql`CURRENT_TIMESTAMP`),
  status: int().notNull().default(1),
  countryCode: text("ccode")
    .references(() => country.countryCode)
    .references((): AnyMySqlColumn => users.referralCode),
  referralCode: int("code"),
  referredBy: int("refercode"),
  wallet: int().notNull().default(0),
  email: varchar({ length: 200 }),
  isGuest: tinyint("is_guest"),
});
