import { mysqlTable, int, varchar, timestamp } from "drizzle-orm/mysql-core";

export const phones = mysqlTable("phones", {
  id: int("id").primaryKey().autoincrement(),
  type: varchar("type", { length: 20 }),
  number: varchar("number", { length: 20 }).notNull(),
  code: varchar("code", { length: 5 }),
  createdAt: timestamp("date_created").notNull().defaultNow(),
  modifiedAt: timestamp("date_modified").notNull().defaultNow().onUpdateNow(),
});

export type NewPhone = typeof phones.$inferInsert;