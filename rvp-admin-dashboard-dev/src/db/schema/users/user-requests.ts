import {
  mysqlTable,
  int,
  date,
  text,
  timestamp,
  mysqlEnum,
} from "drizzle-orm/mysql-core";
import { users } from "./users";

export const userRequests = mysqlTable("user_requests", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id),
  requestType: mysqlEnum("request_type", [
    "milk_testing",
    "expert_advice",
    "special_request",
  ]),
  scheduledDate: date("scheduled_date"),
  requestDetails: text("request_details"),
  requestStatus: mysqlEnum("request_status", [
    "pending",
    "scheduled",
    "completed",
    "cancelled",
  ]),
  createdAt: timestamp("date_created").defaultNow(),
  updatedAt: timestamp("date_updated").defaultNow().onUpdateNow(),
});

export type NewUserRequest = typeof userRequests.$inferInsert;
