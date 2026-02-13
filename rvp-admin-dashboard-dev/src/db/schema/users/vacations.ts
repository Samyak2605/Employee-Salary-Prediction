import {
  mysqlTable,
  int,
  text,
  date,
  tinyint,
  mysqlEnum,
} from "drizzle-orm/mysql-core";
import { users } from "./users";

export const vacations = mysqlTable("tbl_vacation", {
  id: int("id").primaryKey().autoincrement(),
  vacationDates: text("vacation_dates").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  userId: int("uid")
    .notNull()
    .references(() => users.id),
  createdAt: date("created_at").notNull(),
  isEnd: tinyint("is_end").notNull().default(0),
  reason: text("reason"),
  status: mysqlEnum("status", ["scheduled", "canceled", "completed"]).default(
    "scheduled",
  ),
});

export type NewVacation = typeof vacations.$inferInsert;