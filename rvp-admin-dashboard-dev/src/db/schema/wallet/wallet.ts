import {
    mysqlTable,
    int,
    text,
    date,
    tinyint,
    mysqlEnum,
    timestamp,
  } from "drizzle-orm/mysql-core";

export const walletReport = mysqlTable("wallet_report", {
    id: int("id").notNull().autoincrement().primaryKey(),
    uid: int("uid").notNull(),
    message: text("message").notNull(),
    status: text("status").notNull(),
    amt: int("amt").notNull(),
    createdAt: timestamp("created_at")
      .notNull()
      .defaultNow(),
  });
  