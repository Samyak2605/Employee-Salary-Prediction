import {
  mysqlTable,
  int,
  varchar,
  text,
  decimal,
  tinyint,
} from "drizzle-orm/mysql-core";

export const membership = mysqlTable("membership", {
  id: int("membership_id").primaryKey(),
  levelName: varchar("level_name", { length: 50 }),
  levelValue: int("level_value"),
  membershipDurationDays: int("membership_duration_days"),
  description: text("description"),
  benefits: text("benefits"),
  imageUrl: varchar("image_url", { length: 255 }),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  status: tinyint("status").default(1),
});
